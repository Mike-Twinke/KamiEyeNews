export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  articles?: NewsArticle[];
}

export interface NewsArticle {
  id: string;
  title: string;
  description?: string;
  content?: string;
  source: string;
  url: string;
  imageUrl?: string;
  publishedAt: Date;
  category?: string;
  language: 'en' | 'ru';
}

export interface ChatResponse {
  message: string;
  articles?: NewsArticle[];
}

export interface NewsResponse {
  articles: NewsArticle[];
  totalResults: number;
}

export type Language = 'en' | 'ru';

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  active: boolean;
}
