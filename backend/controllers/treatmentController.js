const Treatment = require('../models/Treatment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Notification = require('../models/Notification');
const User = require('../models/User');
const {
  sendMedicationReminderEmail,
  sendTreatmentCompletedEmail
} = require('../services/emailService');

// @desc    Get all treatments (or filter by patient/doctor)
// @route   GET /api/treatments
// @access  Private
exports.getTreatments = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      query.doctor = doctor._id;
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }
      query.patient = patient._id;
    }

    // Admin sees all, or filters can be passed via query string
    if (req.query.patientId) {
      query.patient = req.query.patientId;
    }
    if (req.query.doctorId) {
      query.doctor = req.query.doctorId;
    }
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Search query on patient name
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: 'i' };
      const matchingPatients = await Patient.find().populate({
        path: 'user',
        match: { name: searchRegex }
      });
      const patientIds = matchingPatients.filter(p => p.user).map(p => p._id);
      
      query.$and = [
        ...(query.$and || []),
        {
          $or: [
            { patient: { $in: patientIds } },
            { diagnosis: searchRegex },
            { treatmentPlan: searchRegex }
          ]
        }
      ];
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const total = await Treatment.countDocuments(query);
    const treatments = await Treatment.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email bloodGroup dateOfBirth gender phone avatar' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name specialization' } })
      .populate({ path: 'prescriptions.appointment', select: 'date timeSlot reason status' })
      .sort({ updatedAt: -1 })
      .skip(startIndex)
      .limit(limit);

    res.json({
      success: true,
      count: treatments.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: treatments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single treatment record by ID
// @route   GET /api/treatments/:id
// @access  Private
exports.getTreatmentById = async (req, res) => {
  try {
    const treatment = await Treatment.findById(req.params.id)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email bloodGroup dateOfBirth gender phone avatar' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name specialization' } })
      .populate({ path: 'prescriptions.appointment', select: 'date timeSlot reason status' });

    if (!treatment) {
      return res.status(404).json({ success: false, message: 'Treatment record not found' });
    }

    // Access control
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (treatment.patient._id.toString() !== patient._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to view this record' });
      }
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (treatment.doctor._id.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to view this record' });
      }
    }

    res.json({ success: true, data: treatment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add physical checkup details to treatment
// @route   POST /api/treatments/:id/checkup
// @access  Private (Doctor/Admin)
exports.addPhysicalCheckup = async (req, res) => {
  try {
    const { weight, bloodPressure, temperature, pulse, symptoms } = req.body;
    const treatment = await Treatment.findById(req.params.id);

    if (!treatment) {
      return res.status(404).json({ success: false, message: 'Treatment record not found' });
    }

    // Verify doctor authority
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (treatment.doctor.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this treatment' });
      }
    }

    // Add checkup
    treatment.physicalCheckups.push({
      weight,
      bloodPressure,
      temperature,
      pulse,
      symptoms,
      date: new Date(),
    });

    treatment.progressNotes = `Logged physical checkup symptoms: ${symptoms}`;
    await treatment.save();

    // Create Notification for patient
    const patientProfile = await Patient.findById(treatment.patient).populate('user');
    if (patientProfile && patientProfile.user) {
      await Notification.create({
        user: patientProfile.user._id,
        title: 'New Checkup Metrics Logged',
        message: `Dr. ${req.user.name} logged your vitals (Weight, BP, Pulse, Temp) on ${new Date().toLocaleDateString()}.`,
        type: 'treatment',
        link: '/treatments'
      });
    }

    res.json({ success: true, message: 'Physical checkup logged successfully', data: treatment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add consultation visit / diagnosis & update status
// @route   POST /api/treatments/:id/visit
// @access  Private (Doctor/Admin)
exports.addVisit = async (req, res) => {
  try {
    const { diagnosis, notes, nextFollowUpDate, status } = req.body;
    const treatment = await Treatment.findById(req.params.id);

    if (!treatment) {
      return res.status(404).json({ success: false, message: 'Treatment record not found' });
    }

    // Verify doctor authority
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (treatment.doctor.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this treatment' });
      }
    }

    // Add visit notes
    treatment.visits.push({
      diagnosis,
      notes,
      nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : null,
      date: new Date(),
    });

    // Update root level fields
    treatment.diagnosis = diagnosis;
    treatment.treatmentPlan = notes;
    treatment.progressNotes = notes;
    if (nextFollowUpDate) {
      treatment.nextFollowUpDate = new Date(nextFollowUpDate);
    }

    // Update supervisor status if provided
    if (status) {
      treatment.status = status;
    }

    await treatment.save();

    // Create Notification for patient
    const patientProfile = await Patient.findById(treatment.patient).populate('user');
    if (patientProfile && patientProfile.user) {
      await Notification.create({
        user: patientProfile.user._id,
        title: 'New Visit Notes Recorded',
        message: `Consultation logged: Diagnosis: ${diagnosis}. Status is now: ${status || treatment.status}.`,
        type: 'treatment',
        link: '/treatments'
      });

      // Auto-schedule follow-up if nextFollowUpDate is provided
      if (nextFollowUpDate) {
        const FollowUp = require('../models/FollowUp');
        const { sendFollowUpReminderEmail } = require('../services/emailService');

        const followUp = await FollowUp.create({
          patient: treatment.patient,
          doctor: treatment.doctor,
          treatment: treatment._id,
          followUpDate: new Date(nextFollowUpDate),
          notes: `Scheduled during consultation visit. Diagnosis: ${diagnosis}`,
          status: 'scheduled'
        });

        // Create follow-up notification
        await Notification.create({
          user: patientProfile.user._id,
          title: 'Follow-Up Scheduled',
          message: `Dr. ${req.user.name} has scheduled a follow-up appointment for you on ${new Date(nextFollowUpDate).toLocaleDateString()}.`,
          type: 'followup',
          link: '/followups'
        });

        // Send email reminder
        await sendFollowUpReminderEmail(patientProfile.user, followUp);
      }

      // Send email if treatment completed
      if (status === 'completed' || status === 'discharged') {
        await sendTreatmentCompletedEmail(patientProfile.user, treatment);
      }
    }

    res.json({ success: true, message: 'Visit logged successfully', data: treatment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add prescription to treatment
// @route   POST /api/treatments/:id/prescription
// @access  Private (Doctor/Admin)
exports.addPrescription = async (req, res) => {
  try {
    const { medicationName, dosage, frequency, duration, instructions, appointmentId } = req.body;
    const treatment = await Treatment.findById(req.params.id);

    if (!treatment) {
      return res.status(404).json({ success: false, message: 'Treatment record not found' });
    }

    // Verify doctor authority
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (treatment.doctor.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this treatment' });
      }
    }

    // Add prescription
    treatment.prescriptions.push({
      medicationName,
      dosage,
      frequency,
      duration,
      instructions,
      appointment: appointmentId || null,
      date: new Date(),
    });

    await treatment.save();

    // Notify patient
    const patientProfile = await Patient.findById(treatment.patient).populate('user');
    if (patientProfile && patientProfile.user) {
      const prescription = treatment.prescriptions[treatment.prescriptions.length - 1];
      
      await Notification.create({
        user: patientProfile.user._id,
        title: 'Prescription Added',
        message: `Dr. ${req.user.name} prescribed ${medicationName} (${dosage}) - ${frequency}.`,
        type: 'medication',
        link: '/treatments'
      });

      // Dispatch Nodemailer Email
      await sendMedicationReminderEmail(patientProfile.user, prescription);
    }

    res.json({ success: true, message: 'Prescription added successfully', data: treatment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
