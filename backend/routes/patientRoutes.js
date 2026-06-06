const express = require('express');
const router = express.Router();
const {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
} = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin', 'doctor'), getPatients);
router.get('/:id', protect, getPatientById);
router.post('/', protect, authorize('admin'), createPatient);
router.put('/:id', protect, updatePatient);
router.delete('/:id', protect, authorize('admin'), deletePatient);

module.exports = router;
