const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  moodScore: { type: Number, required: true, min: 1, max: 5 },
  emotion: { type: String, required: true },
  explanation: { type: String },
  intensity: { type: Number, min: 1, max: 10 },
  tags: { type: [String] }
}, {
  timestamps: true
});

const Mood = mongoose.model('Mood', moodSchema);
module.exports = Mood;
