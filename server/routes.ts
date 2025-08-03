import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { analyzeNewsQuery, generateNewsResponse } from "./services/openai";
import { analyzeNewsQueryGroq, generateNewsResponseGroq, generateCurrencyResponseGroq, generateGeneralResponseGroq, generateContextualResponseGroq, generateWeatherResponseGroq } from "./services/groq";
import { ChatSessionService } from "./services/chatSession";
import { getExchangeRate, getCurrencyComparison, getPopularCurrencies, getAllWorldCurrencies, getMajorCurrencies, formatCurrency, getCurrencyName } from "./services/currency";
import { getCurrentWeather, getWeatherForecast } from "./services/weather";
import { searchNews, getRecommendedNews, getTrendingNews } from "./services/news";
import { recommendationEngine } from "./services/recommendation";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { storage } from "./storage";
import { ChatResponse, NewsResponse, RecommendationResponse } from "@shared/schema";

const chatRequestSchema = z.object({
  message: z.string().min(1),
  language: z.enum(['en', 'ru']).default('en'),
  sessionId: z.string().optional(),
});

const newsRequestSchema = z.object({
  category: z.string().optional(),
  language: z.enum(['en', 'ru']).default('en'),
  page: z.number().default(1),
  limit: z.number().default(10)
});

// Helper functions for user style analysis
function analyzeQueryStyle(query: string): string {
  const lowercaseQuery = query.toLowerCase();
  
  // Detect youth/casual style
  if (/\b(привет|хай|yo|hey|wassup|че как|норм|кул|збс|имба|бро|чувак)\b/.test(lowercaseQuery)) {
    return 'youth';
  }
  
  // Detect formal style
  if (/\b(здравствуйте|добро пожаловать|благодарю|позвольте|прошу|hello sir|good morning|thank you)\b/.test(lowercaseQuery)) {
    return 'formal';
  }
  
  // Detect professional style
  if (/\b(анализ|отчет|данные|статистика|результаты|analysis|report|data|statistics)\b/.test(lowercaseQuery)) {
    return 'professional';
  }
  
  // Default to casual
  return 'casual';
}

function getDefaultPersonality() {
  return {
    formality: 5,
    friendliness: 7,
    brevity: 6,
    technicality: 5,
    humor: 5
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Chat endpoint - processes user messages and returns AI responses with relevant news
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, language, sessionId } = chatRequestSchema.parse(req.body);
      
      // Get user profile if authenticated
      let userProfile = null;
      if ((req as any).user && (req as any).user.claims) {
        const userId = (req as any).user.claims.sub;
        userProfile = await storage.getUser(userId);
        
        // Update user's communication style based on current message
        if (userProfile) {
          const detectedStyle = analyzeQueryStyle(message);
          const currentStyle = userProfile.communicationStyle;
          
          // Update style if it has changed or if it's the user's first interaction
          if (!currentStyle || currentStyle !== detectedStyle) {
            const personality = userProfile.personality || getDefaultPersonality();
            await storage.updateUserCommunicationStyle(userId, detectedStyle, personality);
            userProfile.communicationStyle = detectedStyle;
          }
        }
      }
      
      // Use Groq API for analysis
      const analysis = await analyzeNewsQueryGroq(message, language);
      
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
        responseMessage = await generateNewsResponseGroq(message, articles, language);
      } else if (analysis.intent === 'currency_check') {
        // Handle currency queries - always try to find the requested information
        let currencyData = null;
        
        if (analysis.currencyAction === 'convert' && analysis.currencyFrom && analysis.currencyTo) {
          // Direct conversion request
          currencyData = await getExchangeRate(analysis.currencyFrom, analysis.currencyTo, analysis.amount || 1);
        } else if (analysis.currencyAction === 'compare' && analysis.currencyFrom) {
          // Comparison request
          const targetCurrencies = analysis.currencyTo ? [analysis.currencyTo] : ['EUR', 'GBP', 'JPY', 'RUB', 'UAH'];
          currencyData = await getCurrencyComparison(analysis.currencyFrom, targetCurrencies);
        } else {
          // Smart currency detection from keywords
          const messageText = message.toLowerCase();
          
          // Check for specific currencies mentioned
          const currencyMentions: string[] = [];
          if (messageText.includes('гривн') || messageText.includes('uah') || messageText.includes('hryvnia')) {
            currencyMentions.push('UAH');
          }
          if (messageText.includes('рубл') || messageText.includes('rub') || messageText.includes('рубл')) {
            currencyMentions.push('RUB');
          }
          if (messageText.includes('доллар') || messageText.includes('usd') || messageText.includes('dollar')) {
            currencyMentions.push('USD');
          }
          if (messageText.includes('евро') || messageText.includes('eur') || messageText.includes('euro')) {
            currencyMentions.push('EUR');
          }
          
          if (currencyMentions.length >= 2) {
            // Two currencies mentioned - do conversion
            currencyData = await getExchangeRate(currencyMentions[0], currencyMentions[1], 1);
            console.log('Currency conversion result:', currencyData);
          } else if (currencyMentions.length === 1) {
            // One currency mentioned - show comparison with major currencies
            const targetCurrencies = ['USD', 'EUR', 'RUB', 'UAH'].filter(c => c !== currencyMentions[0]);
            currencyData = await getCurrencyComparison(currencyMentions[0], targetCurrencies);
            console.log('Currency comparison result:', currencyData);
          } else if (messageText.includes('все валют') || messageText.includes('all currenc') || 
                     messageText.includes('мировые валют') || messageText.includes('world currenc') ||
                     messageText.includes('полный список') || messageText.includes('complete list')) {
            currencyData = await getAllWorldCurrencies(analysis.currencyFrom || 'USD');
          } else if (messageText.includes('основные валют') || messageText.includes('major currenc') ||
                     messageText.includes('главные валют') || messageText.includes('main currenc')) {
            currencyData = await getMajorCurrencies(analysis.currencyFrom || 'USD');
          } else {
            // Default to popular currencies comparison
            currencyData = await getPopularCurrencies();
          }
        }
        
        responseMessage = await generateCurrencyResponseGroq(message, currencyData, language);
      } else if (analysis.intent === 'weather_check') {
        // Handle weather queries - explain limitations and suggest alternatives
        const location = analysis.location || (language === 'ru' ? 'неизвестного места' : 'unknown location');
        responseMessage = await generateWeatherResponseGroq(message, location, language);
      } else {
        // General chat response with user profile
        responseMessage = await generateGeneralResponseGroq(message, language, userProfile);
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
      
      // Enhanced category search with more diverse sources
      const promises = [
        // Main category search
        searchNews({
          category,
          language,
          pageSize: 15,
          sortBy: Math.random() > 0.5 ? 'publishedAt' : 'popularity'
        })
      ];

      // Add related keyword searches for more variety
      if (category === 'world') {
        const worldKeywords = language === 'ru' ? 
          ['международные события', 'глобальные новости', 'мировая политика'] :
          ['international events', 'global news', 'world politics', 'foreign affairs'];
        
        promises.push(
          searchNews({
            keywords: [worldKeywords[Math.floor(Math.random() * worldKeywords.length)]],
            language,
            pageSize: 10,
            sortBy: 'publishedAt'
          })
        );
      }

      const results = await Promise.all(promises);
      const allArticles = results.flat();
      
      // Remove duplicates and shuffle
      const uniqueArticles = allArticles.filter((article, index, arr) => 
        arr.findIndex(a => a.title === article.title) === index
      );
      
      const shuffledArticles = uniqueArticles.sort(() => Math.random() - 0.5).slice(0, 15);
      
      const response: NewsResponse = {
        articles: shuffledArticles,
        totalResults: shuffledArticles.length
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

  // Currency exchange rate endpoint
  app.get("/api/currency/rate/:from/:to", async (req, res) => {
    try {
      const { from, to } = req.params;
      const amount = parseFloat(req.query.amount as string) || 1;
      
      const rate = await getExchangeRate(from, to, amount);
      
      if (!rate) {
        return res.status(404).json({ 
          error: 'Currency not found or exchange rate unavailable' 
        });
      }
      
      res.json(rate);
    } catch (error) {
      console.error('Currency rate endpoint error:', error);
      res.status(500).json({ 
        error: 'Failed to get exchange rate' 
      });
    }
  });

  // Currency comparison endpoint
  app.get("/api/currency/compare/:base", async (req, res) => {
    try {
      const { base } = req.params;
      const targets = req.query.targets as string;
      const targetCurrencies = targets ? targets.split(',') : ['EUR', 'GBP', 'JPY', 'RUB'];
      
      const comparison = await getCurrencyComparison(base, targetCurrencies);
      
      if (!comparison) {
        return res.status(404).json({ 
          error: 'Currency comparison unavailable' 
        });
      }
      
      res.json(comparison);
    } catch (error) {
      console.error('Currency comparison endpoint error:', error);
      res.status(500).json({ 
        error: 'Failed to get currency comparison' 
      });
    }
  });

  // Popular currencies endpoint
  app.get("/api/currency/popular", async (req, res) => {
    try {
      const popular = await getPopularCurrencies();
      
      if (!popular) {
        return res.status(500).json({ 
          error: 'Failed to get popular currencies' 
        });
      }
      
      res.json(popular);
    } catch (error) {
      console.error('Popular currencies endpoint error:', error);
      res.status(500).json({ 
        error: 'Failed to get popular currencies' 
      });
    }
  });

  // All world currencies endpoint
  app.get("/api/currency/all/:base?", async (req, res) => {
    try {
      const { base = 'USD' } = req.params;
      const allCurrencies = await getAllWorldCurrencies(base);
      
      if (!allCurrencies) {
        return res.status(500).json({ 
          error: 'Failed to get all world currencies' 
        });
      }
      
      res.json(allCurrencies);
    } catch (error) {
      console.error('All world currencies endpoint error:', error);
      res.status(500).json({ 
        error: 'Failed to get all world currencies' 
      });
    }
  });

  // Major currencies endpoint
  app.get("/api/currency/major/:base?", async (req, res) => {
    try {
      const { base = 'USD' } = req.params;
      const majorCurrencies = await getMajorCurrencies(base);
      
      if (!majorCurrencies) {
        return res.status(500).json({ 
          error: 'Failed to get major currencies' 
        });
      }
      
      res.json(majorCurrencies);
    } catch (error) {
      console.error('Major currencies endpoint error:', error);
      res.status(500).json({ 
        error: 'Failed to get major currencies' 
      });
    }
  });

  // Weather endpoint for checking current weather
  app.get("/api/weather/current/:location", async (req, res) => {
    try {
      const { location } = req.params;
      const weatherData = await getCurrentWeather(location);
      
      if (!weatherData) {
        return res.status(503).json({ 
          error: 'Weather data unavailable. API key not configured or API request failed.',
          suggestion: 'Please configure OPENWEATHER_API_KEY environment variable'
        });
      }
      
      res.json(weatherData);
    } catch (error) {
      console.error('Weather endpoint error:', error);
      res.status(500).json({ 
        error: 'Failed to get weather data',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Weather forecast endpoint
  app.get("/api/weather/forecast/:location", async (req, res) => {
    try {
      const { location } = req.params;
      const days = parseInt(req.query.days as string) || 5;
      const forecast = await getWeatherForecast(location, days);
      
      if (!forecast || forecast.length === 0) {
        return res.status(503).json({ 
          error: 'Weather forecast unavailable. API key not configured or API request failed.',
          suggestion: 'Please configure OPENWEATHER_API_KEY environment variable'
        });
      }
      
      res.json({ forecast });
    } catch (error) {
      console.error('Weather forecast endpoint error:', error);
      res.status(500).json({ 
        error: 'Failed to get weather forecast',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // AI-Powered Recommendation endpoints
  app.get("/api/recommendations/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const { language = 'en' } = req.query;
      
      const recommendations = await recommendationEngine.generateRecommendations(
        userId, 
        language as 'en' | 'ru'
      );
      
      res.json(recommendations);
    } catch (error) {
      console.error('Recommendations endpoint error:', error);
      res.status(500).json({ 
        recommendations: [], 
        totalResults: 0 
      });
    }
  });

  // Track user interactions with articles
  app.post("/api/interactions", async (req, res) => {
    try {
      const { userId, sessionId, articleId, actionType, actionValue, metadata } = req.body;
      
      if (!userId || !sessionId || !articleId || !actionType) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      await recommendationEngine.trackInteraction(
        userId, 
        sessionId, 
        articleId, 
        actionType, 
        actionValue, 
        metadata
      );
      
      res.json({ success: true });
    } catch (error) {
      console.error('Interaction tracking error:', error);
      res.status(500).json({ error: 'Failed to track interaction' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
