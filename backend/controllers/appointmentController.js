const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Treatment = require('../models/Treatment');
const Notification = require('../models/Notification');
const User = require('../models/User');
const {
  sendAppointmentApprovedEmail,
  sendAppointmentRejectedEmail
} = require('../services/emailService');

// @desc    Book a new appointment (Patient)
// @route   POST /api/appointments
// @access  Private
exports.bookAppointment = async (req, res) => {
  try {
    const { date, timeSlot, reason, symptoms, doctorId } = req.body;

    // Get patient profile ID linked to user
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    // Book appointment
    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctorId || patient.assignedDoctor || null, // Patient can request a doctor or use primary
      date,
      timeSlot,
      reason,
      symptoms: symptoms || reason,
      status: 'pending',
    });

    // Notify Patient
    await Notification.create({
      user: req.user._id,
      title: 'Appointment Request Received',
      message: `Your appointment request for ${new Date(date).toDateString()} is pending approval.`,
      type: 'appointment',
      link: '/appointments',
    });

    // Notify Admins
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await Notification.create({
        user: admin._id,
        title: 'New Appointment Request',
        message: `${req.user.name} has requested an appointment on ${new Date(date).toDateString()}.`,
        type: 'appointment',
        link: '/appointments',
      });
    }

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private
exports.getAppointments = async (req, res) => {
  try {
    let query = {};

    // Filter appointments based on user roles
    if (req.user.role === 'admin') {
      // Admin sees all
    } else if (req.user.role === 'doctor') {
      // Find doctor profile
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      // Doctor sees appointments assigned to them, or pending appointments with no doctor
      query.$or = [
        { doctor: doctor._id },
        { status: 'pending', doctor: null }
      ];
    } else {
      // Patient sees their own appointments
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }
      query.patient = patient._id;
    }

    // Apply additional filters
    if (req.query.status) {
      query.status = req.query.status;
    }
    if (req.query.doctorId) {
      query.doctor = req.query.doctorId;
    }
    if (req.query.patientId) {
      query.patient = req.query.patientId;
    }

    // Search query (on patient name, doctor name, or reason/symptoms)
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: 'i' };

      const matchingPatients = await Patient.find().populate({
        path: 'user',
        match: { name: searchRegex }
      });
      const patientIds = matchingPatients.filter(p => p.user).map(p => p._id);

      const matchingDoctors = await Doctor.find().populate({
        path: 'user',
        match: { name: searchRegex }
      });
      const doctorIds = matchingDoctors.filter(d => d.user).map(d => d._id);

      query.$and = [
        ...(query.$and || []),
        {
          $or: [
            { patient: { $in: patientIds } },
            { doctor: { $in: doctorIds } },
            { reason: searchRegex },
            { symptoms: searchRegex }
          ]
        }
      ];
    }

    // Pagination variables
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Sorting
    let sortQuery = { date: 1 };
    if (req.query.sort) {
      const parts = req.query.sort.split(':');
      sortQuery[parts[0]] = parts[1] === 'desc' ? -1 : 1;
    }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone avatar' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name specialization' } })
      .sort(sortQuery)
      .skip(startIndex)
      .limit(limit);

    res.json({
      success: true,
      count: appointments.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: appointments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update appointment status/doctor assignment (Admin/Doctor)
// @route   PUT /api/appointments/:id
// @access  Private
exports.updateAppointment = async (req, res) => {
  try {
    let appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Authorization
    if (req.user.role !== 'admin' && req.user.role !== 'doctor') {
      return res.status(403).json({ success: false, message: 'Not authorized to update appointments' });
    }

    const { status, doctorId } = req.body;

    if (status) appointment.status = status;
    if (doctorId) appointment.doctor = doctorId;

    await appointment.save();

    // Re-populate to trigger notifications and email triggers
    appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'patient', populate: { path: 'user' } })
      .populate({ path: 'doctor', populate: { path: 'user' } });

    // If confirmed and a doctor is assigned, initialize the Treatment cycle
    if (appointment.status === 'confirmed' && appointment.doctor) {
      // Check if patient already has a treatment document with this doctor, or create one
      let treatment = await Treatment.findOne({
        patient: appointment.patient._id,
        doctor: appointment.doctor._id,
        status: { $in: ['active', 'under-observation'] }
      });

      if (!treatment) {
        treatment = await Treatment.create({
          patient: appointment.patient._id,
          doctor: appointment.doctor._id,
          status: 'active',
          physicalCheckups: [],
          visits: [],
          prescriptions: []
        });

        // Set the doctor as the primary doctor in Patient record if not already assigned
        await Patient.findByIdAndUpdate(appointment.patient._id, {
          assignedDoctor: appointment.doctor._id
        });
      }
    }

    // Send email and notification updates
    const patientUser = appointment.patient?.user;
    if (patientUser && status) {
      if (status === 'confirmed') {
        await Notification.create({
          user: patientUser._id,
          title: 'Appointment Confirmed',
          message: `Your appointment scheduled on ${new Date(appointment.date).toDateString()} has been confirmed.`,
          type: 'appointment',
          link: '/appointments',
        });
        await sendAppointmentApprovedEmail(patientUser, appointment, appointment.doctor);
      } else if (status === 'rejected') {
        await Notification.create({
          user: patientUser._id,
          title: 'Appointment Declined',
          message: `Your appointment request for ${new Date(appointment.date).toDateString()} has been rejected.`,
          type: 'appointment',
          link: '/appointments',
        });
        await sendAppointmentRejectedEmail(patientUser, appointment);
      }
    }

    res.json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create appointment on behalf of a patient (Doctor)
// @route   POST /api/appointments/doctor-create
// @access  Private/Doctor
exports.createAppointmentByDoctor = async (req, res) => {
  try {
    const { patientId, date, timeSlot, reason, symptoms } = req.body;

    if (!patientId) {
      return res.status(400).json({ success: false, message: 'patientId is required.' });
    }
    if (!date) {
      return res.status(400).json({ success: false, message: 'Appointment date is required.' });
    }
    if (!timeSlot) {
      return res.status(400).json({ success: false, message: 'Time slot is required.' });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Reason for appointment is required.' });
    }

    // Verify the patient exists
    const patient = await Patient.findById(patientId).populate('user');
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found.' });
    }

    // Get the doctor profile of the logged-in doctor
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }

    // Create the appointment — status is 'confirmed' since the doctor is directly scheduling it
    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctor._id,
      date,
      timeSlot,
      reason: reason.trim(),
      symptoms: symptoms ? symptoms.trim() : reason.trim(),
      status: 'confirmed',
    });

    // Initialize the Treatment cycle for the doctor-patient pair if not already active
    let treatment = await Treatment.findOne({
      patient: patient._id,
      doctor: doctor._id,
      status: { $in: ['active', 'under-observation'] }
    });

    if (!treatment) {
      treatment = await Treatment.create({
        patient: patient._id,
        doctor: doctor._id,
        status: 'active',
        physicalCheckups: [],
        visits: [],
        prescriptions: []
      });

      // Set the doctor as the primary doctor in Patient record if not already assigned
      await Patient.findByIdAndUpdate(patient._id, {
        assignedDoctor: doctor._id
      });
    }

    // Notify the patient
    if (patient.user) {
      await Notification.create({
        user: patient.user._id,
        title: 'Appointment Scheduled by Doctor',
        message: `Dr. ${req.user.name} has scheduled an appointment for you on ${new Date(date).toDateString()} at ${timeSlot}.`,
        type: 'appointment',
        link: '/appointments',
      });

      // Send confirmation email
      await sendAppointmentApprovedEmail(patient.user, appointment, doctor);
    }

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
