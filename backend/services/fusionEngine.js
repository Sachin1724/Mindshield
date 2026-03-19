/**
 * Fusion Engine — Combines text emotion signals into a unified mental state.
 * 
 * Accepts emotion data from text analysis (Gemini) and returns
 * a fused assessment with state classification and recommendation.
 */

function fuseSignals({ textEmotion, faceEmotion, attentionLevel = 100 }) {
  const textStress = textEmotion?.stress ?? 30;
  const faceStress = faceEmotion?.stress ?? textStress; // Fallback to text if no face data
  const mood = textEmotion?.mood ?? (faceEmotion?.mood || 'neutral');
  const intensity = textEmotion?.intensity ?? (faceEmotion?.intensity || 5);

  // Fused Stress: Weigh vision (facial cue) if available, otherwise text
  // Text is 60%, Face is 40% if both exist
  let finalStress = faceEmotion 
    ? Math.round((textStress * 0.6) + (faceStress * 0.4))
    : Math.round(textStress);

  // Distraction penalty: If attention level is low, stress is perceived as "unfocused/avoidant"
  if (attentionLevel < 50) {
    finalStress = Math.min(100, finalStress + 10);
  }

  // State classification
  let state, recommendation;

  if (finalStress > 80) {
    state = 'critical';
    recommendation = "Sachin, your stress levels are very high. Relax karne ki koshish karo. Would you like to connect with a professional right now?";
  } else if (finalStress > 60) {
    state = 'high_stress';
    recommendation = "You seem under pressure. Ek break banta hai! Try a short walk or a breathing exercise. Main hoon na to talk.";
  } else if (finalStress > 40) {
    state = 'moderate';
    recommendation = "Thoda stress lag raha hai. Keeping your wellness routine is key today. Take it easy.";
  } else {
    state = 'stable';
    recommendation = "You're in a good zone! Iss positive energy ko maintain karo. Sab badhiya hai.";
  }

  return {
    finalStress,
    state,
    mood,
    intensity,
    attentionLevel,
    recommendation,
    timestamp: new Date().toISOString()
  };
}

module.exports = { fuseSignals };
