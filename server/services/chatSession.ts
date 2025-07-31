import type { InsertChatSession, InsertChatMessage, ChatSession, ChatMessage } from "@shared/schema";

// Simple in-memory storage for sessions and messages
const sessions = new Map<string, ChatSession>();
const messages = new Map<string, ChatMessage[]>();

export class ChatSessionService {
  // Create a new chat session
  static async createSession(data: Partial<InsertChatSession>): Promise<ChatSession> {
    const session: ChatSession = {
      id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: data.userId || null,
      title: data.title || 'New Conversation',
      topic: data.topic || null,
      language: data.language || 'en',
      startedAt: new Date(),
      lastActivity: new Date(),
      metadata: data.metadata || {}
    };
    
    sessions.set(session.id, session);
    messages.set(session.id, []);
    
    return session;
  }

  // Get session by ID
  static async getSession(sessionId: string): Promise<ChatSession | null> {
    return sessions.get(sessionId) || null;
  }

  // Update session activity and metadata
  static async updateSession(sessionId: string, updates: Partial<InsertChatSession>): Promise<void> {
    const session = sessions.get(sessionId);
    if (session) {
      const updatedSession = {
        ...session,
        ...updates,
        lastActivity: new Date()
      };
      sessions.set(sessionId, updatedSession);
    }
  }

  // Add message to session
  static async addMessage(sessionId: string, data: Omit<InsertChatMessage, 'sessionId'>): Promise<ChatMessage> {
    const message: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sessionId,
      userId: null,
      content: data.content,
      role: data.role,
      timestamp: new Date(),
      metadata: data.metadata || {}
    };

    const sessionMessages = messages.get(sessionId) || [];
    sessionMessages.push(message);
    messages.set(sessionId, sessionMessages);

    // Update session last activity
    await this.updateSession(sessionId, {});

    return message;
  }

  // Get conversation history for a session
  static async getConversationHistory(sessionId: string, limit: number = 50): Promise<ChatMessage[]> {
    const sessionMessages = messages.get(sessionId) || [];
    return sessionMessages.slice(-limit);
  }

  // Analyze conversation context to understand style, mood, and topic
  static async analyzeConversationContext(sessionId: string): Promise<{
    topic: string | null;
    style: 'casual' | 'formal' | 'professional' | 'friendly' | 'technical' | 'polite';
    mood: 'neutral' | 'positive' | 'negative' | 'excited' | 'serious' | 'humorous';
    keyWords: string[];
  }> {
    const sessionMessages = await this.getConversationHistory(sessionId);
    
    if (sessionMessages.length === 0) {
      return {
        topic: null,
        style: 'friendly',
        mood: 'neutral',
        keyWords: []
      };
    }

    // Get user messages to analyze style and mood
    const userMessages = sessionMessages.filter(msg => msg.role === 'user');
    const allContent = userMessages.map(msg => msg.content).join(' ').toLowerCase();

    // Simple style detection
    let style: 'casual' | 'formal' | 'professional' | 'friendly' | 'technical' | 'polite' = 'friendly';
    
    if (allContent.includes('пожалуйста') || allContent.includes('please') || 
        allContent.includes('спасибо') || allContent.includes('thank') ||
        allContent.includes('извините') || allContent.includes('sorry')) {
      style = 'polite';
    } else if (allContent.includes('норм') || allContent.includes('окей') || 
               allContent.includes('ok') || allContent.includes('кст') ||
               allContent.includes('btw') || allContent.includes('чё') ||
               allContent.includes('what\'s up') || allContent.includes('sup')) {
      style = 'casual';
    }

    // Simple mood detection
    let mood: 'neutral' | 'positive' | 'negative' | 'excited' | 'serious' | 'humorous' = 'neutral';
    
    if (allContent.includes('!') || allContent.includes('круто') || 
        allContent.includes('awesome') || allContent.includes('отлично')) {
      mood = 'excited';
    } else if (allContent.includes('ха') || allContent.includes('lol') ||
               allContent.includes('смешно') || allContent.includes('funny')) {
      mood = 'humorous';
    }

    // Extract keywords (simplified)
    const keyWords = Array.from(new Set(
      allContent
        .split(/\s+/)
        .filter(word => word.length > 3)
        .slice(0, 10)
    ));

    // Try to determine topic from recent messages
    const recentContent = sessionMessages.slice(-6).map(msg => msg.content).join(' ');
    let topic: string | null = null;
    
    if (recentContent.toLowerCase().includes('политик') || recentContent.toLowerCase().includes('politic')) {
      topic = 'политика';
    } else if (recentContent.toLowerCase().includes('экономик') || recentContent.toLowerCase().includes('econom')) {
      topic = 'экономика';
    }

    return {
      topic,
      style,
      mood,
      keyWords
    };
  }
}