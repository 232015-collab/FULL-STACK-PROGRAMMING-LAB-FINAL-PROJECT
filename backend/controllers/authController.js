const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const jwt = require('jsonwebtoken');
const { logActivity } = require('./activityController');

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'superSecretKeyForHealthcareApp123!', {
    expiresIn: '30d',
  });
};

// @desc    Register user (defaults to patient)
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, role, ...profileDetails } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create user
    const userRole = role || 'patient';
    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
    });

    let profile = null;

    // Automatically create Patient or Doctor profile records
    if (userRole === 'patient') {
      profile = await Patient.create({
        user: user._id,
        dateOfBirth: profileDetails.dateOfBirth || new Date('1990-01-01'),
        gender: profileDetails.gender || 'Male',
        bloodGroup: profileDetails.bloodGroup || 'O+',
        phone: profileDetails.phone || '0000000000',
        address: profileDetails.address || 'Not Specified',
      });
    } else if (userRole === 'doctor') {
      profile = await Doctor.create({
        user: user._id,
        specialization: profileDetails.specialization || 'General Practitioner',
        experience: profileDetails.experience || 1,
        availability: profileDetails.availability || 'Mon-Fri 9AM - 5PM',
        phone: profileDetails.phone || '0000000000',
        bio: profileDetails.bio || '',
      });
    }

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileId: profile ? profile._id : null,
      },
    });

    // Log the registration activity
    await logActivity(user._id, 'PROFILE_UPDATED', `User registered as ${userRole}`);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Fetch corresponding profile ID based on role
    let profileId = null;
    if (user.role === 'patient') {
      const patient = await Patient.findOne({ user: user._id });
      if (patient) profileId = patient._id;
    } else if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: user._id });
      if (doctor) profileId = doctor._id;
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileId,
      },
    });

    // Log login activity
    await logActivity(user._id, 'LOGIN', 'User logged in successfully', req.ip);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    let profile = null;

    if (user.role === 'patient') {
      profile = await Patient.findOne({ user: user._id }).populate('assignedDoctor');
    } else if (user.role === 'doctor') {
      profile = await Doctor.findOne({ user: user._id });
    }

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      profile,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
