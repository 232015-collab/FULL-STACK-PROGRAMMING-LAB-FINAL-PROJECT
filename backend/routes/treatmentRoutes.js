const express = require('express');
const router = express.Router();
const {
  getTreatments,
  getTreatmentById,
  addPhysicalCheckup,
  addVisit,
  addPrescription,
} = require('../controllers/treatmentController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getTreatments);
router.get('/:id', protect, getTreatmentById);
router.post('/:id/checkup', protect, addPhysicalCheckup);
router.post('/:id/visit', protect, addVisit);
router.post('/:id/prescription', protect, addPrescription);

module.exports = router;
