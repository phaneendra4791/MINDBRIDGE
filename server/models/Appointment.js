const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  // Legacy fields (kept optional for backward compatibility)
  name: { type: String },
  date: { type: Date },
  time: { type: String },
  message: { type: String },

  // New fields for counsellor dashboard
  studentName: { type: String },
  counsellorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dateTime: { type: Date },
  topic: { type: String },
  status: { type: String, enum: ['pending', 'scheduled', 'in-progress', 'completed', 'cancelled'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
