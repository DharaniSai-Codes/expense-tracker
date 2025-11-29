import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

const SYSTEM_PROMPT = `You are an expert financial advisor. 
Analyze the provided financial transaction data. 
Identify spending patterns, potential savings, and give 3 actionable bullet points of advice. 
Keep the tone professional yet encouraging.
If the user has negative balance, warn them gently.`;

export const getFinancialAdvice = async (transactions: Transaction[]): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return "Please set your API Key to use the AI Financial Advisor.";
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Filter for last 30 days to keep context relevant and small
    const recent = transactions.slice(0, 50); 
    
    const dataSummary = JSON.stringify(recent.map(t => ({
      type: t.type,
      category: t.category,
      amount: t.amount,
      date: t.date
    })));

    const prompt = `Here is my recent financial activity: ${dataSummary}. Please provide a brief analysis and 3 tips.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      }
    });

    return response.text || "No insights could be generated at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I couldn't connect to the financial brain right now. Please check your API key.";
  }
};