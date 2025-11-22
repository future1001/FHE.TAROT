import { GoogleGenAI } from "@google/genai";
import { TarotCard, SpreadType, Language } from '../types';

// Read API key from environment variable (Vite uses import.meta.env)
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';

// Safe initialization
let ai: GoogleGenAI | null = null;
if (apiKey && apiKey !== 'PLACEHOLDER_API_KEY') {
  try {
    ai = new GoogleGenAI({ apiKey });
    console.log('✅ Gemini AI initialized');
  } catch (error) {
    console.error('Failed to initialize Gemini AI:', error);
  }
}

export const generateReading = async (cards: TarotCard[], spread: SpreadType, lang: Language): Promise<string> => {
  if (!ai) {
    console.warn("⚠️ Gemini API not available. Using fallback interpretation.");
    // Return a meaningful fallback based on the cards
    return generateFallbackReading(cards, spread, lang);
  }

  const cardNames = cards.map(c => lang === 'zh' ? c.name_cn || c.name : c.name).join(", ");

  const languageInstruction = lang === 'zh'
    ? "Respond in Simplified Chinese. Use a mystical, poetic, and slightly ancient Chinese tone (like wuxia or daoist text)."
    : "Respond in English. Use a mystical, ethereal, and poetic tone.";

  const prompt = `
    Act as a mystical, ancient Tarot reader.
    I have drawn the following cards for a "${spread}" spread: ${cardNames}.

    ${languageInstruction}

    Please provide a short, cryptic yet insightful interpretation of these cards.
    Do not be too wordy. Keep it under 100 words.
    Focus on the interplay between light and shadow, fate and free will.
  `;

  try {
    console.log('🤖 Calling Gemini API...');
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: prompt,
    });

    const text = response.text || generateFallbackReading(cards, spread, lang);
    console.log('✅ Gemini response received');
    return text;

  } catch (error: any) {
    console.error("❌ Gemini API Error:", error);
    console.error("Error details:", error.message || error);

    // Return fallback instead of error message
    return generateFallbackReading(cards, spread, lang);
  }
};

/**
 * Generate a fallback reading when API is not available
 */
function generateFallbackReading(cards: TarotCard[], spread: SpreadType, lang: Language): string {
  const cardNames = cards.map(c => lang === 'zh' ? c.name_cn || c.name : c.name);

  if (lang === 'zh') {
    if (cards.length === 1) {
      return `${cardNames[0]}显现。此卡象征着变化的潜流，预示着新的开始与选择。倾听内心的声音，答案就在你的直觉之中。`;
    } else {
      return `${cardNames.join('、')}相继显现。这些牌面交织着过去的回音、当下的抉择与未来的可能。命运之轮缓缓转动，而你握有选择的钥匙。`;
    }
  } else {
    if (cards.length === 1) {
      return `${cardNames[0]} emerges from the cosmic veil. This card speaks of hidden currents and coming changes. Trust your intuition, for the answers lie within.`;
    } else {
      return `${cardNames.join(', ')} reveal themselves in sequence. These cards weave together echoes of the past, choices of the present, and possibilities of the future. The wheel of fate turns, yet you hold the key to your path.`;
    }
  }
}
