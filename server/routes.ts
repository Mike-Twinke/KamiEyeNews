import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { analyzeNewsQuery, generateNewsResponse } from "./services/openai";
import { analyzeNewsQueryGroq, generateNewsResponseGroq } from "./services/groq";
import { searchNews, getRecommendedNews, getTrendingNews } from "./services/news";
import { ChatResponse, NewsResponse } from "@shared/schema";

const chatRequestSchema = z.object({
  message: z.string().min(1),
  language: z.enum(['en', 'ru']).default('en')
});

const newsRequestSchema = z.object({
  category: z.string().optional(),
  language: z.enum(['en', 'ru']).default('en'),
  page: z.number().default(1),
  limit: z.number().default(10)
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Chat endpoint - processes user messages and returns AI responses with relevant news
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, language } = chatRequestSchema.parse(req.body);
      
      // Choose AI service based on available API keys
      const useGroq = process.env.GROQ_API_KEY && !process.env.OPENAI_API_KEY;
      
      // Analyze the user's query to understand intent
      const analysis = useGroq 
        ? await analyzeNewsQueryGroq(message, language)
        : await analyzeNewsQuery(message, language);
      
      let articles: any[] = [];
      let responseMessage = '';
      
      if (analysis.intent === 'news_search') {
        // Search for relevant news based on the query
        articles = await searchNews({
          keywords: analysis.keywords,
          category: analysis.category,
          language: analysis.language,
          pageSize: 5
        });
        
        // Generate AI response based on found articles
        responseMessage = useGroq
          ? await generateNewsResponseGroq(message, articles, language)
          : await generateNewsResponse(message, articles, language);
      } else {
        // Handle general chat or unclear queries
        responseMessage = language === 'ru' 
          ? 'Привет! Я KAMI-EYE, ваш умный помощник по новостям. Спросите меня о любых новостях!'
          : 'Hello! I\'m KAMI-EYE, your smart news assistant. Ask me about any news!';
      }
      
      const response: ChatResponse = {
        message: responseMessage,
        articles: articles.length > 0 ? articles : undefined
      };
      
      res.json(response);
    } catch (error) {
      console.error('Chat endpoint error:', error);
      res.status(500).json({ 
        message: 'An error occurred while processing your request.' 
      });
    }
  });

  // Get recommended news for the sidebar
  app.get("/api/news/recommended", async (req, res) => {
    try {
      const { language = 'en' } = req.query;
      const articles = await getRecommendedNews(language as 'en' | 'ru');
      
      const response: NewsResponse = {
        articles,
        totalResults: articles.length
      };
      
      res.json(response);
    } catch (error) {
      console.error('Recommended news endpoint error:', error);
      res.status(500).json({ 
        articles: [], 
        totalResults: 0 
      });
    }
  });

  // Get trending news
  app.get("/api/news/trending", async (req, res) => {
    try {
      const { language = 'en' } = req.query;
      const articles = await getTrendingNews(language as 'en' | 'ru');
      
      const response: NewsResponse = {
        articles,
        totalResults: articles.length
      };
      
      res.json(response);
    } catch (error) {
      console.error('Trending news endpoint error:', error);
      res.status(500).json({ 
        articles: [], 
        totalResults: 0 
      });
    }
  });

  // Search news by category
  app.get("/api/news/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const { language = 'en', page = 1, limit = 10 } = newsRequestSchema.parse(req.query);
      
      const articles = await searchNews({
        category,
        language,
        pageSize: limit
      });
      
      const response: NewsResponse = {
        articles,
        totalResults: articles.length
      };
      
      res.json(response);
    } catch (error) {
      console.error('Category news endpoint error:', error);
      res.status(500).json({ 
        articles: [], 
        totalResults: 0 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
