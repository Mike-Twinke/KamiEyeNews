import { sql } from "drizzle-orm";
import { and, eq, desc, gt, gte, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { userInteractions, userPreferences, articleRecommendations, newsArticles } from "@shared/schema";
import type { NewsArticle, UserPreferences, ArticleRecommendation, RecommendationResponse } from "@shared/schema";
import { analyzeNewsQueryGroq } from "./groq";

// Database connection
const sqlConnection = neon(process.env.DATABASE_URL!);
const db = drizzle(sqlConnection);

interface UserReadingPattern {
  categories: Record<string, number>;
  sources: Record<string, number>;
  readingSpeed: number;
  sessionLength: number;
  preferredTimeOfDay: string[];
  topicInterests: Record<string, number>;
}

interface RecommendationFactors {
  categoryMatch: number;
  sourcePreference: number;
  topicRelevance: number;
  readingTimeMatch: number;
  freshness: number;
  engagement: number;
}

export class NewsRecommendationEngine {
  private readonly ALGORITHM_VERSION = 'v1.0';
  private readonly MAX_RECOMMENDATIONS = 20;
  private readonly MIN_CONFIDENCE_SCORE = 0.3;

  /**
   * Analyze user interactions to build reading patterns
   */
  async analyzeUserBehavior(userId: string): Promise<UserReadingPattern> {
    // Get user interactions from last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const interactions = await db
      .select({
        actionType: userInteractions.actionType,
        actionValue: userInteractions.actionValue,
        timestamp: userInteractions.timestamp,
        metadata: userInteractions.metadata,
        articleId: userInteractions.articleId
      })
      .from(userInteractions)
      .where(
        and(
          eq(userInteractions.userId, userId),
          gte(userInteractions.timestamp, thirtyDaysAgo)
        )
      );

    // Get articles for these interactions
    const articleIds = Array.from(new Set(interactions.map(i => i.articleId).filter(Boolean))) as string[];
    const articles = articleIds.length > 0 ? await db
      .select()
      .from(newsArticles)
      .where(inArray(newsArticles.id, articleIds)) : [];

    const articleMap = new Map(articles.map(a => [a.id, a]));

    // Analyze patterns
    const categories: Record<string, number> = {};
    const sources: Record<string, number> = {};
    const topicInterests: Record<string, number> = {};
    let totalReadTime = 0;
    let readingSessions = 0;
    const hourlyActivity: Record<number, number> = {};

    for (const interaction of interactions) {
      if (!interaction.articleId) continue;
      const article = articleMap.get(interaction.articleId);
      if (!article) continue;

      const weight = this.getActionWeight(interaction.actionType);
      
      // Category preferences
      if (article.category) {
        categories[article.category] = (categories[article.category] || 0) + weight;
      }

      // Source preferences
      sources[article.source] = (sources[article.source] || 0) + weight;

      // Reading time analysis
      if (interaction.actionType === 'read_time' && interaction.actionValue) {
        totalReadTime += interaction.actionValue;
        readingSessions++;
      }

      // Time patterns
      const hour = new Date(interaction.timestamp!).getHours();
      hourlyActivity[hour] = (hourlyActivity[hour] || 0) + 1;

      // Topic analysis from article titles and descriptions
      await this.extractTopicInterests(article, topicInterests, weight);
    }

    // Normalize scores
    const totalCategoryScore = Object.values(categories).reduce((a, b) => a + b, 0);
    const totalSourceScore = Object.values(sources).reduce((a, b) => a + b, 0);
    const totalTopicScore = Object.values(topicInterests).reduce((a, b) => a + b, 0);

    Object.keys(categories).forEach(cat => {
      categories[cat] = categories[cat] / totalCategoryScore;
    });

    Object.keys(sources).forEach(src => {
      sources[src] = sources[src] / totalSourceScore;
    });

    Object.keys(topicInterests).forEach(topic => {
      topicInterests[topic] = topicInterests[topic] / totalTopicScore;
    });

    // Determine preferred time of day
    const preferredTimeOfDay = Object.entries(hourlyActivity)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 6)
      .map(([hour]) => hour);

    return {
      categories,
      sources,
      readingSpeed: readingSessions > 0 ? totalReadTime / readingSessions : 200,
      sessionLength: readingSessions > 0 ? totalReadTime / readingSessions : 300,
      preferredTimeOfDay: preferredTimeOfDay.map(h => `${h}:00`),
      topicInterests
    };
  }

  /**
   * Generate personalized news recommendations
   */
  async generateRecommendations(userId: string, language: 'en' | 'ru' = 'en'): Promise<RecommendationResponse> {
    // Get or create user preferences
    let userPrefs = await this.getUserPreferences(userId);
    if (!userPrefs) {
      userPrefs = await this.initializeUserPreferences(userId, language);
    }

    // Analyze recent behavior
    const readingPattern = await this.analyzeUserBehavior(userId);

    // Get fresh articles from last 3 days
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const candidateArticles = await db
      .select()
      .from(newsArticles)
      .where(
        and(
          eq(newsArticles.language, language),
          gte(newsArticles.publishedAt, threeDaysAgo)
        )
      )
      .orderBy(desc(newsArticles.publishedAt))
      .limit(100);

    // Score each article
    const scoredRecommendations: (ArticleRecommendation & { article: NewsArticle })[] = [];

    for (const article of candidateArticles) {
      const score = await this.calculateRecommendationScore(article, readingPattern, userPrefs);
      
      if (score.total >= this.MIN_CONFIDENCE_SCORE) {
        const recommendation: ArticleRecommendation & { article: NewsArticle } = {
          id: `${Date.now()}-${Math.random()}`,
          userId,
          articleId: article.id,
          score: score.total,
          reason: this.generateRecommendationReason(score, language),
          algorithmVersion: this.ALGORITHM_VERSION,
          isActive: true,
          createdAt: new Date(),
          viewedAt: null,
          clickedAt: null,
          article
        };

        scoredRecommendations.push(recommendation);
      }
    }

    // Sort by score and take top recommendations
    scoredRecommendations.sort((a, b) => b.score - a.score);
    const topRecommendations = scoredRecommendations.slice(0, this.MAX_RECOMMENDATIONS);

    // Save recommendations to database
    if (topRecommendations.length > 0) {
      await this.saveRecommendations(topRecommendations);
    }

    // Update user preferences based on current patterns
    await this.updateUserPreferences(userId, readingPattern);

    return {
      recommendations: topRecommendations,
      totalResults: topRecommendations.length,
      userProfile: {
        categories: Object.keys(readingPattern.categories).slice(0, 5),
        preferredTopics: readingPattern.topicInterests,
        readingPatterns: {
          averageReadTime: readingPattern.readingSpeed,
          preferredSources: Object.keys(readingPattern.sources).slice(0, 3),
          sessionLength: readingPattern.sessionLength
        }
      }
    };
  }

  /**
   * Track user interaction with articles
   */
  async trackInteraction(
    userId: string, 
    sessionId: string, 
    articleId: string, 
    actionType: string, 
    actionValue?: number,
    metadata?: any
  ): Promise<void> {
    try {
      await db.insert(userInteractions).values({
        userId,
        sessionId,
        articleId,
        actionType,
        actionValue,
        metadata
      });

      // Update recommendation clicked status if applicable
      if (actionType === 'click') {
        await db
          .update(articleRecommendations)
          .set({ clickedAt: new Date() })
          .where(
            and(
              eq(articleRecommendations.userId, userId),
              eq(articleRecommendations.articleId, articleId),
              eq(articleRecommendations.isActive, true)
            )
          );
      }
    } catch (error) {
      console.error('Error tracking interaction:', error);
    }
  }

  private async calculateRecommendationScore(
    article: NewsArticle, 
    pattern: UserReadingPattern, 
    preferences: UserPreferences
  ): Promise<RecommendationFactors & { total: number }> {
    const factors: RecommendationFactors = {
      categoryMatch: 0,
      sourcePreference: 0,
      topicRelevance: 0,
      readingTimeMatch: 0,
      freshness: 0,
      engagement: 0
    };

    // Category matching
    if (article.category && pattern.categories[article.category]) {
      factors.categoryMatch = pattern.categories[article.category];
    }

    // Source preference
    if (pattern.sources[article.source]) {
      factors.sourcePreference = pattern.sources[article.source];
    }

    // Topic relevance using AI analysis
    factors.topicRelevance = await this.calculateTopicRelevance(article, pattern.topicInterests);

    // Article freshness (newer = higher score)
    const hoursOld = (Date.now() - new Date(article.publishedAt).getTime()) / (1000 * 60 * 60);
    factors.freshness = Math.max(0, 1 - (hoursOld / 72)); // Decay over 3 days

    // Estimated reading time match
    const estimatedReadTime = this.estimateReadingTime(article);
    const readTimeMatch = 1 - Math.abs(estimatedReadTime - pattern.readingSpeed) / pattern.readingSpeed;
    factors.readingTimeMatch = Math.max(0, readTimeMatch);

    // Calculate weighted total
    const weights = {
      categoryMatch: 0.25,
      sourcePreference: 0.15,
      topicRelevance: 0.30,
      readingTimeMatch: 0.10,
      freshness: 0.15,
      engagement: 0.05
    };

    const total = Object.entries(factors).reduce((sum, [key, value]) => {
      return sum + (value * (weights[key as keyof typeof weights] || 0));
    }, 0);

    return { ...factors, total };
  }

  private async calculateTopicRelevance(article: NewsArticle, topicInterests: Record<string, number>): Promise<number> {
    try {
      const analysis = await analyzeNewsQueryGroq(
        `${article.title} ${article.description}`,
        'en'
      );

      let relevanceScore = 0;
      const articleKeywords = analysis.keywords || [];
      
      for (const keyword of articleKeywords) {
        if (topicInterests[keyword.toLowerCase()]) {
          relevanceScore += topicInterests[keyword.toLowerCase()];
        }
      }

      return Math.min(1, relevanceScore);
    } catch {
      return 0.1; // Default low relevance if analysis fails
    }
  }

  private async extractTopicInterests(article: NewsArticle, interests: Record<string, number>, weight: number): Promise<void> {
    try {
      const text = `${article.title} ${article.description || ''}`;
      const analysis = await analyzeNewsQueryGroq(text, 'en');
      
      if (analysis.keywords) {
        for (const keyword of analysis.keywords) {
          const lowerKeyword = keyword.toLowerCase();
          interests[lowerKeyword] = (interests[lowerKeyword] || 0) + weight;
        }
      }
    } catch {
      // Continue without keyword extraction if analysis fails
    }
  }

  private getActionWeight(actionType: string): number {
    const weights = {
      'view': 1,
      'click': 2,
      'share': 4,
      'like': 3,
      'read_time': 1.5
    };
    return weights[actionType as keyof typeof weights] || 1;
  }

  private estimateReadingTime(article: NewsArticle): number {
    const text = `${article.title} ${article.description || ''} ${article.content || ''}`;
    const wordCount = text.split(' ').length;
    return wordCount / 200; // Assume 200 words per minute
  }

  private generateRecommendationReason(score: RecommendationFactors & { total: number }, language: 'en' | 'ru'): string {
    const reasons = [];
    
    if (score.categoryMatch > 0.3) {
      reasons.push(language === 'ru' ? 'совпадает с вашими интересами' : 'matches your interests');
    }
    if (score.topicRelevance > 0.4) {
      reasons.push(language === 'ru' ? 'релевантная тема' : 'relevant topic');
    }
    if (score.freshness > 0.7) {
      reasons.push(language === 'ru' ? 'свежие новости' : 'breaking news');
    }
    if (score.sourcePreference > 0.3) {
      reasons.push(language === 'ru' ? 'предпочитаемый источник' : 'preferred source');
    }

    return reasons.join(', ') || (language === 'ru' ? 'рекомендовано ИИ' : 'AI recommended');
  }

  private async getUserPreferences(userId: string): Promise<UserPreferences | null> {
    const prefs = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId))
      .limit(1);

    return prefs[0] || null;
  }

  private async initializeUserPreferences(userId: string, language: 'en' | 'ru'): Promise<UserPreferences> {
    const defaultPrefs = {
      userId,
      categories: ['technology', 'world', 'business'],
      sources: [],
      keywords: [],
      language,
      readingSpeed: 200,
      sessionLength: 300,
      timeZone: 'UTC',
      preferredTopics: {}
    };

    const inserted = await db.insert(userPreferences).values(defaultPrefs).returning();
    return inserted[0];
  }

  private async updateUserPreferences(userId: string, pattern: UserReadingPattern): Promise<void> {
    try {
      await db
        .update(userPreferences)
        .set({
          categories: Object.keys(pattern.categories).slice(0, 10),
          readingSpeed: pattern.readingSpeed,
          sessionLength: pattern.sessionLength,
          preferredTopics: pattern.topicInterests,
          updatedAt: new Date()
        })
        .where(eq(userPreferences.userId, userId));
    } catch (error) {
      console.error('Error updating user preferences:', error);
    }
  }

  private async saveRecommendations(recommendations: (ArticleRecommendation & { article: NewsArticle })[]): Promise<void> {
    try {
      const recsToSave = recommendations.map(rec => ({
        userId: rec.userId,
        articleId: rec.articleId,
        score: rec.score,
        reason: rec.reason,
        algorithmVersion: rec.algorithmVersion
      }));

      await db.insert(articleRecommendations).values(recsToSave);
    } catch (error) {
      console.error('Error saving recommendations:', error);
    }
  }
}

// Export singleton instance
export const recommendationEngine = new NewsRecommendationEngine();