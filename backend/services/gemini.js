const axios = require('axios');

const API_KEY = process.env.GEMINI_API_KEY;
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'; // Fallback to stable if lite fails

async function callGemini(prompt, useJson = true) {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;
    
    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: useJson ? { responseMimeType: "application/json" } : {}
    };

    const res = await axios.post(url, payload);
    const resultText = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!resultText) throw new Error('No content returned from Gemini');
    return useJson ? JSON.parse(resultText) : resultText;
  } catch (err) {
    console.error('Gemini API Error:', err.response?.data || err.message);
    throw err;
  }
}

async function analyzeMood(text) {
  const prompt = `Analyze the emotional tone of this input and return ONLY a JSON response matching this schema:
  {
    "moodScore": Number (1 to 5),
    "emotion": String (e.g. happy, sad, anxious, neutral),
    "intensity": Number (1 to 10),
    "tags": Array of Strings (2-4 relevant tags like "Work", "Social", "Personal", "Health", etc.),
    "explanation": String (Short explanation)
  }
  Input: "${text}"`;
  return await callGemini(prompt);
}

async function analyzeJournal(text) {
  const prompt = `Analyze this journal entry and return ONLY a JSON response matching this schema:
  {
    "moodScore": Number (1 to 5),
    "emotions": Array of Strings,
    "stressLevel": String (low, medium, or high),
    "suggestion": String (One supportive suggestion),
    "insight": String (A deeper reflection on the primary themes or progress)
  }
  Entry: "${text}"`;
  return await callGemini(prompt);
}

async function analyzeQuiz(answersArray) {
  const prompt = `Based on these mental health quiz answers (scale 0-3, higher is worse): [${answersArray.join(', ')}].
  Classify mental stress level. Return ONLY a JSON response matching:
  {
    "level": String (low, medium, or high),
    "explanation": String,
    "recommendation": String
  }`;
  return await callGemini(prompt);
}

async function analyzeSessionReport(conversationHistory, fusionStats) {
  const prompt = `You are a Senior Mental Health Analyst. Analyze this session deeply.
  
  Conversation History:
  ${JSON.stringify(conversationHistory, null, 2)}
  
  Emotion Trends (Fusion Data):
  ${JSON.stringify(fusionStats, null, 2)}
  
  Provide a detailed report in JSON format:
  {
    "summary": "2-3 sentences of overall session mood",
    "patterns": ["3 key emotional patterns detected"],
    "stressAnalysis": "Deep dive into stress triggers observed",
    "recommendations": ["3 actionable wellness steps tailored to this user"],
    "state": "One of: Stable, Recovering, Needs Attention, Critical"
  }
  
  Be human-like, supportive, and professional. Return ONLY JSON.`;
  return await callGemini(prompt);
}

async function detectEmotion(text) {
  const prompt = `Analyze the emotional state from this text and return ONLY a JSON response matching this schema:
  {
    "stress": Number (0 to 100, where 100 is extremely stressed),
    "mood": String (one of: "happy", "calm", "neutral", "sad", "anxious", "angry", "overwhelmed"),
    "intensity": Number (1 to 10),
    "keywords": Array of Strings (2-4 emotional keywords detected)
  }
  Text: "${text.replace(/"/g, '\\"')}"`;
  return await callGemini(prompt);
}

module.exports = {
  analyzeMood,
  analyzeJournal,
  analyzeQuiz,
  analyzeSessionReport,
  detectEmotion
};
