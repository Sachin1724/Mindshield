const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: String, required: true }, 
  time: { type: String, required: true },
  status: { type: String, enum: ['booked', 'cancelled', 'completed'], default: 'booked' },
  problemDescription: { type: String },
  patientDetails: {
    age: Number,
    gender: String
  }
}, {
  timestamps: true
});

const doctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  specialization: { type: String, required: true },
  experience: { type: String },
  rating: { type: Number, default: 0 },
  about: { type: String },
  clinicName: { type: String },
  fee: { type: Number },
  distance: { type: String },
  image: { type: String },
  reviews: { type: Number, default: 0 },
  availableSlots: [{
    date: { type: String },
    slots: [{ type: String }]
  }]
}, {
  timestamps: true
});

const Appointment = mongoose.model('Appointment', appointmentSchema);
const Doctor = mongoose.model('Doctor', doctorSchema);

module.exports = { Appointment, Doctor };
