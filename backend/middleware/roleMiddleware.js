/**
 * Role-based access control middleware
 * These middleware functions check req.user.role set by the protect middleware
 */

/**
 * Allow only admin users
 */
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin role required.',
    });
  }
  next();
};

/**
 * Allow only doctor users
 */
const doctorOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'doctor') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Doctor role required.',
    });
  }
  next();
};

/**
 * Allow only patient users
 */
const patientOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'patient') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Patient role required.',
    });
  }
  next();
};

/**
 * Allow doctor or admin users
 */
const doctorOrAdmin = (req, res, next) => {
  if (!req.user || !['doctor', 'admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Doctor or Admin role required.',
    });
  }
  next();
};

module.exports = { adminOnly, doctorOnly, patientOnly, doctorOrAdmin };
