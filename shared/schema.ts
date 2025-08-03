import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json, integer, real, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Updated users table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  communicationStyle: text("communication_style"), // 'formal', 'casual', 'youth', 'professional', 'friendly'
  preferredLanguage: text("preferred_language").default('en'), // 'en' | 'ru'
  personality: json("personality").$type<{
    formality: number; // 0-10 scale
    friendliness: number; // 0-10 scale
    brevity: number; // 0-10 scale
    technicality: number; // 0-10 scale
    humor: number; // 0-10 scale
  }>(),
  lastInteraction: timestamp("last_interaction"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  userId: varchar("user_id"),
  content: text("content").notNull(),
  role: text("role").notNull(), // 'user' | 'assistant'
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: json("metadata"), // For storing context, topic, mood, etc.
});

export const chatSessions = pgTable("chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  title: text("title"), // Auto-generated title from conversation
  topic: text("topic"), // Main discussion topic
  language: text("language").default('en'),
  startedAt: timestamp("started_at").defaultNow(),
  lastActivity: timestamp("last_activity").defaultNow(),
  metadata: json("metadata"), // For storing conversation context, mood, style
});

export const newsArticles = pgTable("news_articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  content: text("content"),
  source: text("source").notNull(),
  url: text("url").notNull(),
  imageUrl: text("image_url"),
  publishedAt: timestamp("published_at").notNull(),
  category: text("category"),
  language: text("language").default('en'),
  createdAt: timestamp("created_at").defaultNow(),
});

// User interaction tracking for AI recommendations
export const userInteractions = pgTable("user_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  sessionId: varchar("session_id"),
  articleId: varchar("article_id"),
  actionType: text("action_type").notNull(), // 'view', 'click', 'share', 'like', 'read_time'
  actionValue: real("action_value"), // read time in seconds, rating value, etc.
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: json("metadata"), // Additional context data
});

// User preferences and profile for personalization
export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  categories: json("categories").$type<string[]>(), // Preferred news categories
  sources: json("sources").$type<string[]>(), // Preferred news sources
  keywords: json("keywords").$type<string[]>(), // Interest keywords
  language: text("language").default('en'),
  readingSpeed: real("reading_speed"), // Words per minute
  sessionLength: real("session_length"), // Average session time
  timeZone: text("time_zone"),
  preferredTopics: json("preferred_topics").$type<Record<string, number>>(), // Topic weights
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI-generated article recommendations
export const articleRecommendations = pgTable("article_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  articleId: varchar("article_id"),
  score: real("score").notNull(), // Recommendation confidence score (0-1)
  reason: text("reason"), // Why this article was recommended
  algorithmVersion: text("algorithm_version").default('v1.0'),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  viewedAt: timestamp("viewed_at"),
  clickedAt: timestamp("clicked_at"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).pick({
  sessionId: true,
  content: true,
  role: true,
  metadata: true,
});

export const insertChatSessionSchema = createInsertSchema(chatSessions).pick({
  title: true,
  topic: true,
  language: true,
  metadata: true,
});

export const insertNewsArticleSchema = createInsertSchema(newsArticles).pick({
  title: true,
  description: true,
  content: true,
  source: true,
  url: true,
  imageUrl: true,
  publishedAt: true,
  category: true,
  language: true,
});

export const insertUserInteractionSchema = createInsertSchema(userInteractions).pick({
  userId: true,
  sessionId: true,
  articleId: true,
  actionType: true,
  actionValue: true,
  metadata: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).pick({
  userId: true,
  categories: true,
  sources: true,
  keywords: true,
  language: true,
  readingSpeed: true,
  sessionLength: true,
  timeZone: true,
  preferredTopics: true,
});

export const insertArticleRecommendationSchema = createInsertSchema(articleRecommendations).pick({
  userId: true,
  articleId: true,
  score: true,
  reason: true,
  algorithmVersion: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type ChatSession = typeof chatSessions.$inferSelect;
export type InsertNewsArticle = z.infer<typeof insertNewsArticleSchema>;
export type NewsArticle = typeof newsArticles.$inferSelect;
export type InsertUserInteraction = z.infer<typeof insertUserInteractionSchema>;
export type UserInteraction = typeof userInteractions.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertArticleRecommendation = z.infer<typeof insertArticleRecommendationSchema>;
export type ArticleRecommendation = typeof articleRecommendations.$inferSelect;

// API Response types
export type ChatResponse = {
  message: string;
  sessionId?: string;
  articles?: NewsArticle[];
  context?: {
    topic?: string;
    mood?: string;
    style?: string;
    previousContext?: string;
  };
};

export type NewsResponse = {
  articles: NewsArticle[];
  totalResults: number;
  recommendations?: ArticleRecommendation[];
};

export type RecommendationResponse = {
  recommendations: (ArticleRecommendation & { article: NewsArticle })[];
  totalResults: number;
  userProfile?: {
    categories: string[];
    preferredTopics: Record<string, number>;
    readingPatterns: {
      averageReadTime: number;
      preferredSources: string[];
      sessionLength: number;
    };
  };
};
