const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Mood = require('../models/Mood');
const Journal = require('../models/Journal');

// GET /api/dashboard/live
// Returns real-time stats for the dashboard
router.get('/live', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get latest mood entry
    const latestMood = await Mood.findOne({ user: userId }).sort({ date: -1 });
    
    // Get latest journal entry for insight/suggestion
    const latestJournal = await Journal.findOne({ user: userId }).sort({ createdAt: -1 });

    // Calculate dynamic 7-day average stress (mocked for now based on latest entries)
    // In a real app, this would be a more complex aggregation
    const stressValue = latestMood?.moodScore ? (5 - latestMood.moodScore) * 20 : 35; // Map 1-5 to 100-0%
    
    res.json({
      mood: latestMood?.emotion || 'Neutral',
      moodScore: latestMood?.moodScore || 3,
      intensity: latestMood?.intensity || 5,
      stress: stressValue,
      mentalScore: Math.max(0, 100 - stressValue),
      latestInsight: latestJournal?.insight || 'No insights yet. Start journaling to see AI reflections.',
      latestSuggestion: latestJournal?.suggestion || 'Try a 5-minute meditation to start your day.',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Dashboard live error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
