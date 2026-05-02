import { GoogleGenAI, Type } from "@google/genai";
import { Email, AIAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const analyzeSupportEmail = async (email: Email): Promise<AIAnalysis> => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY environment variable");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this support email for an e-commerce company and provide a structured response.
    
    Email From: ${email.sender}
    Subject: ${email.subject}
    Body: ${email.body}`,
    config: {
      systemInstruction: "You are an expert customer support AI agent. Your goal is to categorize incoming emails, assess priority/sentiment, summarize the issue, and draft a high-quality, professional response. The response should be in JSON and include a detailed draft reply. Use clear, simple language that is easy for non-technical users to understand.\n\nThe suggestedReply MUST strictly follow this exact formal template format, FILLING IN THE BRACKETED PLACEHOLDERS with actual information from the email context:\n\nSubject: Re: [Brief Issue Description] - [Customer Name]\n\nDear [Customer Name],\n\nThank you for bringing this matter to our attention. I sincerely apologize for the inconvenience you experienced with [mention specific issue from the original email].\n\nWe hold ourselves to high standards, and it is clear we did not meet them in this instance. To resolve this, I have [mention a specific, logical action taken based on the email content]. You should see this update within [appropriate timeframe].\n\nWe appreciate your patience and your business.\n\nSincerely,\n\nSupport Representative\nCustomer Success Team\nDeBales AI",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            enum: ["Refund", "Order Issue", "Billing", "Inquiry", "Feedback", "Urgent"],
            description: "The primary category of the support request."
          },
          priority: {
            type: Type.STRING,
            enum: ["High", "Medium", "Low"],
            description: "Priority level based on urgency and sentiment."
          },
          sentiment: {
            type: Type.STRING,
            enum: ["Frustrated", "Neutral", "Positive", "Urgent"],
            description: "Emotional tone of the customer."
          },
          summary: {
            type: Type.STRING,
            description: "A one-sentence summary of the core issue."
          },
          confidence: {
            type: Type.NUMBER,
            description: "Confidence score (0-100) for the analysis."
          },
          suggestedReply: {
            type: Type.STRING,
            description: "A complete, professional draft reply to the customer."
          }
        },
        required: ["category", "priority", "sentiment", "summary", "confidence", "suggestedReply"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || "{}") as AIAnalysis;
    return data;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Failed to analyze email. Invalid AI response format.");
  }
};
