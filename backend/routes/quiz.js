const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const { protect } = require('../middleware/auth');
const { analyzeQuiz } = require('../services/gemini');

router.post('/analyze', protect, async (req, res) => {
  try {
    const { answers } = req.body;
    if (!answers || !Array.isArray(answers)) return res.status(400).json({ message: 'Answers array required' });

    const score = answers.reduce((a, b) => a + b, 0);
    const aiData = await analyzeQuiz(answers);

    const quiz = await Quiz.create({
      user: req.user._id,
      answers,
      score,
      level: aiData.level,
      recommendation: aiData.recommendation
    });

    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/result', protect, async (req, res) => {
  try {
    const latestQuiz = await Quiz.findOne({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(latestQuiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
