const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const { mood, stress } = req.query;
    
    // In a real app, this would query a database of resources
    // For demo, we return a static curated list
    const allResources = [
      { 
        id: "r1", 
        type: "audio", 
        tag: "Meditation",
        title: "Deep Forest Meditation", 
        desc: "A 15-minute guided session to reduce high stress and find inner calm.",
        category: "yoga", 
        match: "98% Mood Match",
        image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=800",
        tags: ["stress", "high", "calm"] 
      },
      { 
        id: "r2", 
        type: "audio", 
        tag: "Music",
        title: "Lo-fi Focus Beats", 
        desc: "Perfect background music for productive afternoons and deep concentration.",
        category: "music", 
        match: "92% Mood Match",
        image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=800",
        tags: ["focus", "productivity"] 
      },
      { 
        id: "r3", 
        type: "read", 
        tag: "Book",
        title: "The Power of Habit", 
        desc: "Understanding how to rewire your daily routines for long-term growth.",
        category: "books", 
        match: "85% Mood Match",
        image: "https://images.unsplash.com/photo-1473186578172-c141e6798ee4?auto=format&fit=crop&q=80&w=800",
        tags: ["growth", "habit"] 
      },
      { 
        id: "r4", 
        type: "audio", 
        tag: "Sleep",
        title: "Midnight Rain", 
        desc: "Gentle rain sounds to help you drift into a deep, restorative sleep.",
        category: "sleep", 
        match: "95% Mood Match",
        image: "https://images.unsplash.com/photo-1534324482290-e147f878f85f?auto=format&fit=crop&q=80&w=800",
        tags: ["sleep", "relax"] 
      }
    ];

    let filtered = allResources;
    if (mood === 'low') filtered = filtered.filter(r => r.tags.includes('low'));
    if (stress === 'high') filtered = filtered.filter(r => r.tags.includes('high'));

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
