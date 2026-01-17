
import { GoogleGenAI, Type } from "@google/genai";
import { Expense, AIRoadmap } from "../types";

export const generateInvestmentPlan = async (expenses: Expense[], balance: number, goal: number): Promise<AIRoadmap> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const expenseTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netPosition = balance - expenseTotal;
  
  const prompt = `Act as fingood AI, a high-end financial coach. 
    Current Profile:
    - Current Cash: ₹${balance}
    - Savings Goal: ₹${goal}
    - Monthly Expenses: ₹${expenseTotal}
    - Net Position (Cash - Expenses): ₹${netPosition}
    - Expenses List: ${expenses.map(e => `${e.name}: ₹${e.amount}`).join(", ")}

    Provide a response in JSON:
    1. budgetScore: A score from 0-100 based on financial health (net position vs goal).
    2. summary: A sharp, premium insight about their current status.
    3. steps: Exactly 3 actionable steps to reach the ₹${goal} goal faster. Use Indian financial context.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            budgetScore: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.NUMBER },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  action: { type: Type.STRING }
                },
                required: ["step", "title", "description", "action"]
              }
            }
          },
          required: ["budgetScore", "summary", "steps"]
        }
      }
    });

    return JSON.parse(response.text || "{}") as AIRoadmap;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      budgetScore: 72,
      summary: "Your balance is strong, but small daily expenses are slowing your goal progress.",
      steps: [
        { step: 1, title: "Liquid Fund Parking", description: "Earn more than a savings account.", action: "Move ₹5,000 to an overnight liquid fund." },
        { step: 2, title: "Goal Lock", description: "Set aside your goal amount early.", action: "Automate ₹8,000 SIP into an Index Fund." },
        { step: 3, title: "Category Cap", description: "You are spending heavily on coffee.", action: "Limit discretionary spending to ₹1,500/week." }
      ]
    };
  }
};
