const express = require('express');
const router = express.Router();
const Mood = require('../models/Mood');
const { protect } = require('../middleware/auth');
const { analyzeMood } = require('../services/gemini');

router.post('/analyze', protect, async (req, res) => {
  try {
    const { text, manualScore, intensity, tags } = req.body;
    let moodData = {};

    if (text) {
      moodData = await analyzeMood(text);
    } else if (manualScore) {
      moodData = {
        moodScore: manualScore,
        emotion: manualScore >= 4 ? 'happy' : manualScore <= 2 ? 'sad' : 'neutral',
        explanation: 'Manually logged',
        intensity: intensity || 5,
        tags: tags || []
      };
    } else {
      return res.status(400).json({ message: 'Provide text or manualScore' });
    }

    const mood = await Mood.create({
      user: req.user._id,
      moodScore: moodData.moodScore,
      emotion: moodData.emotion,
      explanation: moodData.explanation || '',
      intensity: intensity || moodData.intensity || 5,
      tags: tags || moodData.tags || []
    });

    res.status(201).json(mood);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/monthly', protect, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const moods = await Mood.find({
      user: req.user._id,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: 1 });

    res.json(moods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
