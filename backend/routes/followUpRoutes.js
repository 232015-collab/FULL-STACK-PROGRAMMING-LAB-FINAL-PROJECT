const express = require('express');
const router = express.Router();
const {
  getFollowUps,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp
} = require('../controllers/followUpController');
const { protect } = require('../middleware/auth');
const { adminOnly, doctorOnly } = require('../middleware/roleMiddleware');

router.get('/', protect, getFollowUps);
router.post('/', protect, doctorOnly, createFollowUp);
router.put('/:id', protect, doctorOnly, updateFollowUp);
router.delete('/:id', protect, adminOnly, deleteFollowUp);

module.exports = router;
