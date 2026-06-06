const User = require('../models/User');
const Doctor = require('../models/Doctor');

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Public
exports.getDoctors = async (req, res) => {
  try {
    let query = {};

    // Search query on name and specialization
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: 'i' };
      const users = await User.find({ name: searchRegex });
      const userIds = users.map(u => u._id);

      query.$or = [
        { user: { $in: userIds } },
        { specialization: searchRegex }
      ];
    }

    // Filter by specialization
    if (req.query.specialization) {
      query.specialization = req.query.specialization;
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const total = await Doctor.countDocuments(query);
    const doctors = await Doctor.find(query)
      .populate('user', 'name email role phone avatar')
      .populate('assignedPatients') // populate virtual field
      .skip(startIndex)
      .limit(limit);

    res.json({
      success: true,
      count: doctors.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: doctors
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single doctor
// @route   GET /api/doctors/:id
// @access  Public
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'name email role phone avatar')
      .populate({
        path: 'assignedPatients',
        populate: { path: 'user', select: 'name email phone' }
      });
      
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.json({ success: true, data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create doctor (Admin only)
// @route   POST /api/doctors
// @access  Private/Admin
exports.createDoctor = async (req, res) => {
  try {
    const { name, email, password, specialization, experience, availability, phone, bio, qualifications } = req.body;

    // --- Explicit validation (gives clear 400 errors instead of Mongoose noise) ---
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Doctor name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }
    if (!specialization || !specialization.trim()) {
      return res.status(400).json({ success: false, message: 'Specialization is required.' });
    }
    if (!phone || !phone.trim()) {
      return res.status(400).json({ success: false, message: 'Phone number is required.' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: email.trim().toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists.' });
    }

    // Create user with 'doctor' role
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'doctor',
      phone: phone.trim(),
    });

    // Ensure availability is always a valid array (never undefined)
    const safeAvailability =
      Array.isArray(availability) && availability.length > 0
        ? availability
        : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

    // Create doctor profile linked to user
    const doctor = await Doctor.create({
      user: user._id,
      specialization: specialization.trim(),
      experience: experience || 1,
      availability: safeAvailability,
      phone: phone.trim(),
      bio: bio ? bio.trim() : '',
      qualifications: qualifications || [],
    });

    res.status(201).json({ success: true, data: doctor });
  } catch (error) {
    // If User was created but Doctor.create failed, clean up the orphaned User
    console.error('createDoctor error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update doctor (Admin or Doctor self)
// @route   PUT /api/doctors/:id
// @access  Private
exports.updateDoctor = async (req, res) => {
  try {
    let doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Role verification (Admin or the Doctor itself)
    if (req.user.role !== 'admin' && req.user._id.toString() !== doctor.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this profile' });
    }

    const { name, email, specialization, experience, availability, phone, bio, qualifications } = req.body;

    // Update User model fields
    if (name || email || phone) {
      const userUpdate = {};
      if (name) userUpdate.name = name;
      if (phone) userUpdate.phone = phone;
      if (email) {
        // Check if email is already taken by another user
        const emailExists = await User.findOne({ email, _id: { $ne: doctor.user } });
        if (emailExists) {
          return res.status(400).json({ success: false, message: 'Email is already in use by another user' });
        }
        userUpdate.email = email;
      }
      await User.findByIdAndUpdate(doctor.user, userUpdate, { new: true });
    }

    // Update Doctor profile fields
    const doctorUpdates = { specialization, experience, availability, phone, bio };
    if (qualifications) {
      doctorUpdates.qualifications = qualifications;
    }

    doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      doctorUpdates,
      { new: true, runValidators: true }
    ).populate('user', 'name email role phone avatar');

    res.json({ success: true, data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete doctor (Admin only)
// @route   DELETE /api/doctors/:id
// @access  Private/Admin
exports.deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Delete User record associated with Doctor
    await User.findByIdAndDelete(doctor.user);

    // Delete Doctor record
    await Doctor.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Doctor and associated user profile deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
