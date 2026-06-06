const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      default: null, // Assigned upon confirmation
    },
    date: {
      type: Date,
      required: [true, 'Please add appointment date'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Please add a timeslot'],
    },
    reason: {
      type: String,
      required: [true, 'Please provide the symptoms/reason for the appointment'],
    },
    symptoms: {
      type: String,
      default: '',
    },

    status: {
      type: String,
      enum: ['pending', 'confirmed', 'rejected', 'completed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
