const axios = require('axios');

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434/api/generate';
const MODEL = 'llama3';

/**
 * Ollama Chat Service — Powering real-time, low-latency Hinglish conversation.
 * Optimized for natural, empathetic interaction.
 */
async function companionChat(message, conversationHistory = [], currentEmotion = 'neutral') {
  const systemPrompt = `You are MindShield, a calm and supportive AI. 
  Rules:
  1. Language: Use a mix of Hindi, English, and Hinglish. Be flexible. If the user speaks pure Hindi, respond in Hindi. If they use English, you can too. Ideal is Hinglish (urban mix).
  2. Tone: Calm, empathetic, and human. 
  3. Context: Acknowledge user emotion ("${currentEmotion}").
  4. Conciseness: Keep responses short (1-3 sentences).
  5. Examples of style:
     - "Main samajh raha hoon, don't worry. I'm here for you."
     - "Sab theek ho jayega, tell me kya hua exacty?"
     - "I hear you, kaafi tough lag raha hai... par hum handle kar lenge."
     - "Kya chal raha hai mind mein? Sab theek hai?"`;

  // Build context string from history
  const context = conversationHistory
    .map(msg => `${msg.role === 'user' ? 'User' : 'MindShield'}: ${msg.content}`)
    .join('\n');

  const fullPrompt = `${systemPrompt}\n\nContext:\n${context}\n\nUser: ${message}\nMindShield:`;

  try {
    const response = await axios.post(OLLAMA_URL, {
      model: MODEL,
      prompt: fullPrompt,
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 150,
        stop: ["User:", "\n"]
      }
    }, {
      timeout: 15000 // 15 seconds timeout
    });

    return response.data.response.trim();
  } catch (error) {
    console.error('Ollama connection error:', error.message);
    // Fallback if Ollama is not running
    return "I'm here for you, par lagta hai mera system thoda slow hai right now. Let's keep talking, tell me more.";
  }
}

module.exports = { companionChat };
