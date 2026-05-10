export interface SummaryRequest {
  url?: string;
  content: string;
  title: string;
  style: SummaryStyle;
  length: number; // 0 to 100
  language: string;
}

export type SummaryStyle = 
  | 'short' 
  | 'detailed' 
  | 'bullets' 
  | 'insights' 
  | 'beginner' 
  | 'technical' 
  | 'notes' 
  | 'tldr';

export interface SummaryResponse {
  summary: string;
  keyPoints?: string[];
  estimatedReadingTime?: number;
  tags?: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  pageContent: string;
  messages: ChatMessage[];
}

export interface UserHistory {
  id: string;
  url: string;
  title: string;
  favicon?: string;
  summary: string;
  timestamp: number;
}
