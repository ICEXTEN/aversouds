
import { GoogleGenAI } from "@google/genai";

// Fix: Use the mandatory initialization pattern for GoogleGenAI with process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMusicInsights = async (genre: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide 3 short, inspiring tips for a musician who wants to succeed in the ${genre} genre. Return in Ukrainian. Keep it very brief and professional.`,
    });
    // Accessing .text property directly as per modern SDK guidelines
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Не вдалося завантажити рекомендації від ШІ.";
  }
};
