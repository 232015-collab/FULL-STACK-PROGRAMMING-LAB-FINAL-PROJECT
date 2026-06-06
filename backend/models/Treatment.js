const mongoose = require('mongoose');

const checkupSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  weight: { type: String, required: true }, // e.g. "72 kg"
  bloodPressure: { type: String, required: true }, // e.g. "120/80"
  temperature: { type: String, required: true }, // e.g. "98.6 F"
  pulse: { type: String, required: true }, // e.g. "72 bpm"
  symptoms: { type: String, required: true },
});

const visitSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  diagnosis: { type: String, required: true },
  notes: { type: String },
  nextFollowUpDate: { type: Date, default: null },
});

const prescriptionSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  medicationName: { type: String, required: true },
  dosage: { type: String, required: true }, // e.g. "500mg"
  frequency: { type: String, required: true }, // e.g. "Twice a day"
  duration: { type: String, required: true }, // e.g. "7 days"
  instructions: { type: String }, // e.g. "After meals"
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' }, // linked appointment
});

const treatmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'active', 'under-observation', 'completed', 'discharged'],
      default: 'active',
    },
    diagnosis: {
      type: String,
    },
    treatmentPlan: {
      type: String,
    },
    progressNotes: {
      type: String,
    },
    nextFollowUpDate: {
      type: Date,
    },
    physicalCheckups: [checkupSchema],
    visits: [visitSchema],
    prescriptions: [prescriptionSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Treatment', treatmentSchema);
