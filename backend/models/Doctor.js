const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialization: {
      type: String,
      required: [true, 'Please add a specialization'],
      trim: true,
    },
    experience: {
      type: Number,
      required: [true, 'Please add years of experience'],
    },
    availability: {
      type: [String],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    },
    workingHours: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' }
    },
    blockedDates: {
      type: [Date],
      default: []
    },
    phone: {
      type: String,
      required: [true, 'Please add a contact phone number'],
    },
    bio: {
      type: String,
      trim: true,
    },
    qualifications: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for assigned patients
doctorSchema.virtual('assignedPatients', {
  ref: 'Patient',
  localField: '_id',
  foreignField: 'assignedDoctor',
});

module.exports = mongoose.model('Doctor', doctorSchema);

