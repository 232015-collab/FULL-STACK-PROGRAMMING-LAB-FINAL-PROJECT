const express = require('express');
const router = express.Router();
const { getMyActivities, getAllActivities } = require('../controllers/activityController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getMyActivities);
router.get('/all', authorize('admin'), getAllActivities);

module.exports = router;
