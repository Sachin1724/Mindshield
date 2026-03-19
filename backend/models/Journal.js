const mongoose = require('mongoose');

const journalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  moodScore: { type: Number, min: 1, max: 5 },
  emotions: { type: [String] },
  stressLevel: { type: String, enum: ['low', 'medium', 'high'] },
  suggestion: { type: String },
  insight: { type: String }
}, {
  timestamps: true
});

const Journal = mongoose.model('Journal', journalSchema);
module.exports = Journal;
