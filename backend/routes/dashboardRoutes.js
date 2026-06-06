const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Treatment = require('../models/Treatment');
const User = require('../models/User');

// @desc    Get dashboard statistics based on role
// @route   GET /api/dashboard/stats
// @access  Private
router.get('/stats', protect, async (req, res) => {
  try {
    const stats = {};

    if (req.user.role === 'admin') {
      stats.totalDoctors = await Doctor.countDocuments();
      stats.totalPatients = await Patient.countDocuments();
      stats.totalAppointments = await Appointment.countDocuments();
      stats.pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
      stats.activeTreatments = await Treatment.countDocuments({ status: { $in: ['active', 'under-observation'] } });
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (doctor) {
        stats.myPatients = await Patient.countDocuments({ assignedDoctor: doctor._id });
        stats.myAppointments = await Appointment.countDocuments({ doctor: doctor._id });
        stats.myPendingAppointments = await Appointment.countDocuments({ doctor: doctor._id, status: 'pending' });
        stats.myActiveTreatments = await Treatment.countDocuments({ doctor: doctor._id, status: { $in: ['active', 'under-observation'] } });
      } else {
        stats.error = 'Doctor profile not found';
      }
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (patient) {
        stats.myAppointmentsCount = await Appointment.countDocuments({ patient: patient._id });
        stats.myActiveTreatmentsCount = await Treatment.countDocuments({ patient: patient._id, status: { $in: ['active', 'under-observation'] } });
        
        // Find current prescriptions count
        const treatments = await Treatment.find({ patient: patient._id });
        let prescCount = 0;
        treatments.forEach(t => {
          prescCount += t.prescriptions.length;
        });
        stats.myPrescriptionsCount = prescCount;
      } else {
        stats.error = 'Patient profile not found';
      }
    }

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get dashboard analytics for admin charts
// @route   GET /api/dashboard/analytics
// @access  Private/Admin
router.get('/analytics', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied. Admins only.' });
    }

    // 1. Monthly appointments over the last year
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyAppointments = [];
    
    // Initialize last 12 months array
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      monthlyAppointments.push({
        name: `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`,
        appointments: 0,
        monthNum: d.getMonth(),
        yearNum: d.getFullYear()
      });
    }

    const startOfYearDate = new Date();
    startOfYearDate.setFullYear(startOfYearDate.getFullYear() - 1);

    const appointments = await Appointment.find({ date: { $gte: startOfYearDate } });
    appointments.forEach(appt => {
      const apptDate = new Date(appt.date);
      const m = apptDate.getMonth();
      const y = apptDate.getFullYear();

      const item = monthlyAppointments.find(x => x.monthNum === m && x.yearNum === y);
      if (item) {
        item.appointments++;
      }
    });

    // 2. Patient registration growth
    const patientGrowth = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      patientGrowth.push({
        name: `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`,
        patients: 0,
        monthNum: d.getMonth(),
        yearNum: d.getFullYear()
      });
    }

    const patientUsers = await User.find({ role: 'patient', createdAt: { $gte: startOfYearDate } });
    patientUsers.forEach(user => {
      const createdDate = new Date(user.createdAt);
      const m = createdDate.getMonth();
      const y = createdDate.getFullYear();

      const item = patientGrowth.find(x => x.monthNum === m && x.yearNum === y);
      if (item) {
        item.patients++;
      }
    });

    // Accumulate patient numbers to show growth curve
    let cumulative = await Patient.countDocuments({ createdAt: { $lt: startOfYearDate } });
    patientGrowth.forEach(item => {
      cumulative += item.patients;
      item.patients = cumulative; // show total running count
    });

    // 3. Doctor workload distribution (active treatments per doctor)
    const doctors = await Doctor.find().populate('user', 'name');
    const doctorWorkload = [];
    for (const doc of doctors) {
      const activeTreatmentsCount = await Treatment.countDocuments({
        doctor: doc._id,
        status: { $in: ['active', 'under-observation'] }
      });
      doctorWorkload.push({
        name: doc.user?.name || 'Unknown',
        specialization: doc.specialization,
        treatments: activeTreatmentsCount
      });
    }

    // 4. Treatment status breakdown
    const treatmentStats = [
      { name: 'Active', value: await Treatment.countDocuments({ status: 'active' }) },
      { name: 'Under Observation', value: await Treatment.countDocuments({ status: 'under-observation' }) },
      { name: 'Completed', value: await Treatment.countDocuments({ status: 'completed' }) },
      { name: 'Discharged', value: await Treatment.countDocuments({ status: 'discharged' }) }
    ];

    res.json({
      success: true,
      data: {
        monthlyAppointments: monthlyAppointments.map(({ name, appointments }) => ({ name, appointments })),
        patientGrowth: patientGrowth.map(({ name, patients }) => ({ name, patients })),
        doctorWorkload,
        treatmentStats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
