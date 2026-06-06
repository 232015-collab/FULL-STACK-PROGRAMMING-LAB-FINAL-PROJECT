const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getAppointments,
  updateAppointment,
  createAppointmentByDoctor,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');
const { doctorOnly } = require('../middleware/roleMiddleware');

router.get('/', protect, getAppointments);
router.post('/', protect, bookAppointment);
router.post('/doctor-create', protect, doctorOnly, createAppointmentByDoctor);
router.put('/:id', protect, updateAppointment);

module.exports = router;
