const User = require('../models/User');
const Patient = require('../models/Patient');

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private (Admin & Doctor)
exports.getPatients = async (req, res) => {
  try {
    let query = {};

    // Search query on patient name or phone
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: 'i' };
      const users = await User.find({ name: searchRegex });
      const userIds = users.map(u => u._id);

      query.$or = [
        { user: { $in: userIds } },
        { phone: searchRegex },
        { address: searchRegex }
      ];
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const total = await Patient.countDocuments(query);
    const patients = await Patient.find(query)
      .populate('user', 'name email role phone avatar')
      .populate({
        path: 'assignedDoctor',
        populate: { path: 'user', select: 'name specialization' }
      })
      .skip(startIndex)
      .limit(limit);

    res.json({
      success: true,
      count: patients.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: patients
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single patient
// @route   GET /api/patients/:id
// @access  Private
exports.getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('user', 'name email role phone avatar')
      .populate({
        path: 'assignedDoctor',
        populate: { path: 'user', select: 'name specialization' }
      });

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Authorization check (Admin, Doctor, or Patient self)
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'doctor' &&
      req.user._id.toString() !== patient.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this record' });
    }

    res.json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create patient (Admin only)
// @route   POST /api/patients
// @access  Private/Admin
exports.createPatient = async (req, res) => {
  try {
    const { name, email, password, dateOfBirth, gender, bloodGroup, phone, address, assignedDoctor, emergencyContact } = req.body;

    // --- Explicit validation (gives clear 400 errors instead of Mongoose noise) ---
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Patient name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }
    if (!phone || !phone.trim()) {
      return res.status(400).json({ success: false, message: 'Phone number is required.' });
    }
    if (!dateOfBirth) {
      return res.status(400).json({ success: false, message: 'Date of birth is required.' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: email.trim().toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists.' });
    }

    // Create user with 'patient' role
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'patient',
      phone: phone.trim(),
    });

    // Create patient profile linked to user
    const patient = await Patient.create({
      user: user._id,
      dateOfBirth,
      gender: gender || 'Male',
      bloodGroup: bloodGroup || 'O+',
      phone: phone.trim(),
      address: address ? address.trim() : 'Not Specified',
      assignedDoctor: assignedDoctor || null,
      emergencyContact: emergencyContact || { name: '', phone: '', relation: '' },
    });

    res.status(201).json({ success: true, data: patient });
  } catch (error) {
    console.error('createPatient error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update patient (Admin, Doctor, or Patient self)
// @route   PUT /api/patients/:id
// @access  Private
exports.updatePatient = async (req, res) => {
  try {
    let patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Authorization check
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'doctor' &&
      req.user._id.toString() !== patient.user.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this profile' });
    }

    const { name, email, dateOfBirth, gender, bloodGroup, phone, address, assignedDoctor, emergencyContact } = req.body;

    // Update User model fields (only if Admin or Patient self updates)
    if ((name || email || phone) && (req.user.role === 'admin' || req.user._id.toString() === patient.user.toString())) {
      const userUpdate = {};
      if (name) userUpdate.name = name;
      if (phone) userUpdate.phone = phone;
      if (email) {
        const emailExists = await User.findOne({ email, _id: { $ne: patient.user } });
        if (emailExists) {
          return res.status(400).json({ success: false, message: 'Email is already in use by another user' });
        }
        userUpdate.email = email;
      }
      await User.findByIdAndUpdate(patient.user, userUpdate, { new: true });
    }

    // Update Patient profile fields
    const patientUpdates = { dateOfBirth, gender, bloodGroup, phone, address };
    if (emergencyContact) {
      patientUpdates.emergencyContact = emergencyContact;
    }
    
    // Only Admin or Doctor can assign doctors to patients
    if (req.user.role === 'admin' || req.user.role === 'doctor') {
      if (assignedDoctor !== undefined) {
        patientUpdates.assignedDoctor = assignedDoctor === '' ? null : assignedDoctor;
      }
    }

    patient = await Patient.findByIdAndUpdate(
      req.params.id,
      patientUpdates,
      { new: true, runValidators: true }
    )
      .populate('user', 'name email role phone avatar')
      .populate({
        path: 'assignedDoctor',
        populate: { path: 'user', select: 'name specialization' }
      });

    res.json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete patient (Admin only)
// @route   DELETE /api/patients/:id
// @access  Private/Admin
exports.deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Delete User record associated with Patient
    await User.findByIdAndDelete(patient.user);

    // Delete Patient record
    await Patient.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Patient and associated user profile deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
