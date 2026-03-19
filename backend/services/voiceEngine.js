const { OpenAI } = require('openai');
const fs = require('fs');
const path = require('path');

// Initialize OpenAI client
// Initialize OpenAI client only if key is present
const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

if (!openai) {
  console.warn('WARNING: OPENAI_API_KEY is not set in .env. Voice features (Whisper/TTS) will be disabled.');
}

/**
 * Transcribe binary audio data using OpenAI Whisper.
 * @param {string} filePath - Path to the temporary audio file.
 */
async function transcribeAudio(filePath) {
  try {
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: "whisper-1",
      language: "hi", // 'hi' handles Hindi/Hinglish well
    });
    return transcription.text;
  } catch (error) {
    console.error('Whisper Transcription Error:', error.message);
    throw new Error('Failed to transcribe audio. Make sure OPENAI_API_KEY is set.');
  }
}

/**
 * Generate human-like speech from text using OpenAI TTS-1.
 * Returns a base64 encoded audio string or saves to a temp file.
 */
async function generateSpeech(text) {
  try {
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: "nova", // 'nova' is energetic and natural, great for a companion
      input: text,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    return buffer.toString('base64');
  } catch (error) {
    console.error('OpenAI TTS Error:', error.message);
    throw new Error('Failed to generate speech. Make sure OPENAI_API_KEY is set.');
  }
}

module.exports = { transcribeAudio, generateSpeech };
