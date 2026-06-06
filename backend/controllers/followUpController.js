const FollowUp = require('../models/FollowUp');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Notification = require('../models/Notification');
const { sendFollowUpReminderEmail } = require('../services/emailService');

// @desc    Get all follow-ups
// @route   GET /api/followups
// @access  Private
exports.getFollowUps = async (req, res) => {
  try {
    let query = {};

    // Role-based filtering
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      query.doctor = doctor._id;
      if (req.query.patientId) {
        query.patient = req.query.patientId;
      }
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }
      query.patient = patient._id;
      if (req.query.doctorId) {
        query.doctor = req.query.doctorId;
      }
    } else if (req.user.role === 'admin') {
      if (req.query.patientId) {
        query.patient = req.query.patientId;
      }
      if (req.query.doctorId) {
        query.doctor = req.query.doctorId;
      }
    }

    // Pagination & Search
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Optional status filter
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Search (by patient name or doctor name)
    if (req.query.search) {
      // Find matching patient/doctor ids
      const patients = await Patient.find().populate({
        path: 'user',
        match: { name: { $regex: req.query.search, $options: 'i' } }
      });
      const patientIds = patients.filter(p => p.user).map(p => p._id);
      
      const doctors = await Doctor.find().populate({
        path: 'user',
        match: { name: { $regex: req.query.search, $options: 'i' } }
      });
      const doctorIds = doctors.filter(d => d.user).map(d => d._id);

      query.$or = [
        { patient: { $in: patientIds } },
        { doctor: { $in: doctorIds } },
        { notes: { $regex: req.query.search, $options: 'i' } },
        { outcome: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const total = await FollowUp.countDocuments(query);
    const followUps = await FollowUp.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name specialization' } })
      .populate('appointment')
      .sort({ followUpDate: 1 })
      .skip(startIndex)
      .limit(limit);

    res.json({
      success: true,
      count: followUps.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: followUps
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create follow-up appointment
// @route   POST /api/followups
// @access  Private (Doctor only)
exports.createFollowUp = async (req, res) => {
  try {
    const { patientId, appointmentId, treatmentId, followUpDate, notes } = req.body;

    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    const patient = await Patient.findById(patientId).populate('user');
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const followUp = await FollowUp.create({
      patient: patientId,
      doctor: doctor._id,
      appointment: appointmentId || null,
      treatment: treatmentId || null,
      followUpDate,
      notes,
      status: 'scheduled'
    });

    // Send in-app notification to patient
    await Notification.create({
      user: patient.user._id,
      title: 'Follow-Up Scheduled',
      message: `Dr. ${req.user.name} has scheduled a follow-up appointment for you on ${new Date(followUpDate).toLocaleDateString()}.`,
      type: 'followup',
      link: '/followups'
    });

    // Trigger Email
    await sendFollowUpReminderEmail(patient.user, followUp);

    res.status(201).json({ success: true, data: followUp });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update follow-up appointment
// @route   PUT /api/followups/:id
// @access  Private (Doctor only)
exports.updateFollowUp = async (req, res) => {
  try {
    const { notes, outcome, status } = req.body;

    let followUp = await FollowUp.findById(req.params.id).populate({ path: 'patient', populate: { path: 'user' } });
    if (!followUp) {
      return res.status(404).json({ success: false, message: 'Follow-up not found' });
    }

    // Verify doctor owns this follow-up
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor || followUp.doctor.toString() !== doctor._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this follow-up' });
    }

    if (notes) followUp.notes = notes;
    if (outcome) followUp.outcome = outcome;
    if (status) followUp.status = status;

    await followUp.save();

    // Notify patient about completion/updates
    if (status === 'completed') {
      await Notification.create({
        user: followUp.patient.user._id,
        title: 'Follow-Up Completed',
        message: `Your follow-up appointment has been marked as completed. Outcome notes: ${outcome || 'No outcome notes recorded'}`,
        type: 'followup',
        link: '/treatments'
      });
    }

    res.json({ success: true, data: followUp });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete follow-up appointment
// @route   DELETE /api/followups/:id
// @access  Private/Admin
exports.deleteFollowUp = async (req, res) => {
  try {
    const followUp = await FollowUp.findById(req.params.id);
    if (!followUp) {
      return res.status(404).json({ success: false, message: 'Follow-up not found' });
    }

    await FollowUp.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Follow-up appointment deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
