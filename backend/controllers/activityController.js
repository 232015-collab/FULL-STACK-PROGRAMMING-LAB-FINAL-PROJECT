const ActivityLog = require('../models/ActivityLog');

// @desc    Get all activity logs for logged in user
// @route   GET /api/activities
// @access  Private
exports.getMyActivities = async (req, res) => {
  try {
    const activities = await ActivityLog.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
      
    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities
    });
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Get all activity logs (Admin only)
// @route   GET /api/activities/all
// @access  Private/Admin
exports.getAllActivities = async (req, res) => {
  try {
    const activities = await ActivityLog.find()
      .populate('user', 'name role email')
      .sort({ createdAt: -1 })
      .limit(100);
      
    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities
    });
  } catch (error) {
    console.error('Error fetching all activities:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// Utility function to log activity internally
exports.logActivity = async (userId, action, details, ipAddress = '') => {
  try {
    await ActivityLog.create({
      user: userId,
      action,
      details,
      ipAddress
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};
