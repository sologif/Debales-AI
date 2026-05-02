import { GoogleGenAI, Type } from "@google/genai";
import { Email, AIAnalysis } from "../types";

const apiKey = process.env.GEMINI_API_KEY || "";
// Initialize only if we have a key to avoid throwing errors during initialization
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const getMockAnalysis = (email: Email): AIAnalysis => {
  const isRefund = email.subject.toLowerCase().includes('refund') || email.body.toLowerCase().includes('refund');
  const isUrgent = email.subject.toLowerCase().includes('urgent') || email.body.toLowerCase().includes('broken') || email.body.toLowerCase().includes('issue');
  
  return {
    category: isRefund ? 'Refund' : (isUrgent ? 'Order Issue' : 'Inquiry'),
    priority: isUrgent ? 'High' : (isRefund ? 'Medium' : 'Low'),
    sentiment: isUrgent ? 'Frustrated' : 'Neutral',
    summary: `Customer is inquiring about ${email.subject}`,
    confidence: Math.floor(85 + Math.random() * 10),
    suggestedReply: `Subject: Re: ${email.subject} - ${email.sender}\n\nDear ${email.sender},\n\nThank you for bringing this matter to our attention. I sincerely apologize for the inconvenience you experienced.\n\nWe hold ourselves to high standards, and it is clear we did not meet them in this instance. To resolve this, our team is immediately looking into the issue. You should see an update within 24-48 hours.\n\nWe appreciate your patience and your business.\n\nSincerely,\n\nSupport Representative\nCustomer Success Team\nDeBales AI`
  };
};

export const analyzeSupportEmail = async (email: Email): Promise<AIAnalysis> => {
  if (!apiKey || !ai) {
    console.log("No Gemini API key found. Using mock analysis.");
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay
    return getMockAnalysis(email);
  }

  try {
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

    const data = JSON.parse(response.text || "{}") as AIAnalysis;
    return data;
  } catch (error) {
    console.error("Gemini API failed, falling back to mock analysis:", error);
    return getMockAnalysis(email);
  }
};
