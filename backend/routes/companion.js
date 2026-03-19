const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth');
const { detectEmotion, analyzeSessionReport } = require('../services/gemini');
const { companionChat } = require('../services/ollama');
const { fuseSignals } = require('../services/fusionEngine');
const { transcribeAudio, generateSpeech } = require('../services/voiceEngine');

// Multer setup for temporary audio storage
const upload = multer({ dest: 'uploads/' });

// In-memory session store (per-user conversation history)
const sessions = new Map();
const sessionStats = new Map();

// POST /api/companion/chat
// Supports both 'message' (JSON) and 'audio' (Multipart)
router.post('/chat', protect, upload.single('audio'), async (req, res) => {
  let tempPath = null;
  try {
    let { message, faceEmotion, attentionLevel } = req.body;
    
    // 1. Transcription if audio exists
    if (req.file) {
      tempPath = req.file.path;
      message = await transcribeAudio(tempPath);
      console.log('Whisper Transcription:', message);
    }

    if (!message) return res.status(400).json({ message: 'No speech or message detected.' });

    // Parse faceEmotion if it's sent as a string (happens in FormData)
    if (typeof faceEmotion === 'string') {
      try { faceEmotion = JSON.parse(faceEmotion); } catch(_) {}
    }

    const userId = req.user._id.toString();

    // Init session
    if (!sessions.has(userId)) {
      sessions.set(userId, []);
      sessionStats.set(userId, []);
    }
    const history = sessions.get(userId);

    // 2. Multimodal Fusion
    const textEmotion = await detectEmotion(message).catch(() => ({ stress: 30, mood: 'neutral' }));
    const fusionResult = fuseSignals({ textEmotion, faceEmotion, attentionLevel });
    sessionStats.get(userId).push(fusionResult);

    // 3. AI Reply (Ollama)
    const reply = await companionChat(message, history, fusionResult.mood);

    // 4. Human-like Speech Generation (OpenAI TTS)
    const audioContent = await generateSpeech(reply).catch(err => {
      console.error('TTS Error (Fallback to browser):', err.message);
      return null; // Return null if TTS fails (frontend can fallback to browser synthesis)
    });

    // Update history
    history.push({ role: 'user', content: message });
    history.push({ role: 'assistant', content: reply });
    if (history.length > 40) sessions.set(userId, history.slice(-40));

    res.json({
      reply,
      audio: audioContent, // Base64 encoding
      emotion: textEmotion,
      fusion: fusionResult,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Companion chat error:', error);
    res.status(500).json({ message: error.message });
  } finally {
    // Cleanup temp file
    if (tempPath && fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
  }
});

router.post('/report', protect, async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const history = sessions.get(userId) || [];
    const stats = sessionStats.get(userId) || [];
    if (history.length === 0) return res.status(400).json({ message: 'No session data' });

    const report = await analyzeSessionReport(history, stats);
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/session', protect, (req, res) => {
  const userId = req.user._id.toString();
  sessions.delete(userId);
  sessionStats.delete(userId);
  res.json({ message: 'Session cleared' });
});

module.exports = router;
