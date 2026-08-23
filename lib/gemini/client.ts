import { GoogleGenerativeAI } from "@google/generative-ai";

// Centralized Gemini client. Used by all /api/ai/* route handlers.
const apiKey = process.env.GEMINI_API_KEY;

export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export const MODEL_NAME = "gemini-1.5-pro";

export function getModel() {
  if (!genAI) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to .env.local to use AI features."
    );
  }
  return genAI.getGenerativeModel({ model: MODEL_NAME });
}

/**
 * Helper: ask Gemini for a JSON response and parse it safely.
 */
export async function generateJSON<T = unknown>(prompt: string): Promise<T> {
  const model = getModel();
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  // Strip markdown code fences if present
  const cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

/**
 * Helper: plain text generation.
 */
export async function generateText(prompt: string): Promise<string> {
  const model = getModel();
  const result = await model.generateContent(prompt);
  return result.response.text();
}
