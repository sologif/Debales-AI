export type Category = 'Refund' | 'Order Issue' | 'Billing' | 'Inquiry' | 'Feedback' | 'Urgent';
export type Priority = 'High' | 'Medium' | 'Low';
export type Sentiment = 'Frustrated' | 'Neutral' | 'Positive' | 'Urgent';

export interface AIAnalysis {
  category: Category;
  priority: Priority;
  sentiment: Sentiment;
  summary: string;
  confidence: number;
  suggestedReply: string;
}

export interface Email {
  id: string;
  sender: string;
  email: string;
  subject: string;
  body: string;
  timestamp: string;
  read: boolean;
  starred?: boolean;
  deleted?: boolean;
  archived?: boolean;
  isSent?: boolean;
  initials: string;
  color: string;
  analysis?: AIAnalysis;
}
