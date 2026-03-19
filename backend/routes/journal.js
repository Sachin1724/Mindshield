const express = require('express');
const router = express.Router();
const Journal = require('../models/Journal');
const { protect } = require('../middleware/auth');
const { analyzeJournal } = require('../services/gemini');

router.post('/analyze', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Text is required' });

    const aiData = await analyzeJournal(text);

    const journal = await Journal.create({
      user: req.user._id,
      text,
      moodScore: aiData.moodScore,
      emotions: aiData.emotions,
      stressLevel: aiData.stressLevel,
      suggestion: aiData.suggestion,
      insight: aiData.insight
    });

    res.status(201).json(journal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/history', protect, async (req, res) => {
  try {
    const journals = await Journal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(journals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
