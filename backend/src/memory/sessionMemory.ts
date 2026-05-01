import { redis, SESSION_TTL, getSessionKey } from '../config/redis';
import { ChatContext, ChatMessage } from '../types/session.types';

export class SessionMemory {
  /**
   * Save chat context for a user
   */
  static async saveContext(userId: string, context: ChatContext): Promise<void> {
    const key = getSessionKey(userId);
    
    // Add timestamp
    context.lastActivity = new Date().toISOString();
    
    // Store in Redis with TTL
    await redis.setex(key, SESSION_TTL, JSON.stringify(context));
  }

  /**
   * Get chat context for a user
   */
  static async getContext(userId: string): Promise<ChatContext | null> {
    const key = getSessionKey(userId);
    const data = await redis.get<string>(key);
    
    if (!data) return null;
    
    return typeof data === 'string' ? JSON.parse(data) : data;
  }

  /**
   * Add a message to the conversation
   */
  static async addMessage(
    userId: string,
    role: 'user' | 'assistant',
    content: string
  ): Promise<void> {
    let context = await this.getContext(userId);
    
    if (!context) {
      context = {
        messages: [],
        lastActivity: new Date().toISOString(),
      };
    }

    // Add new message
    const message: ChatMessage = {
      role,
      content,
      timestamp: new Date().toISOString(),
    };

    context.messages.push(message);

    // Keep only last 20 messages (prevent memory bloat)
    if (context.messages.length > 20) {
      context.messages = context.messages.slice(-20);
    }

    await this.saveContext(userId, context);
  }

  /**
   * Set pending action (for confirmations/clarifications)
   */
  static async setPendingAction(
    userId: string,
    action: any
  ): Promise<void> {
    let context = await this.getContext(userId);

    if (!context) {
      context = {
        messages: [],
        lastActivity: new Date().toISOString(),
      };
    }

    context.pendingAction = action;
    await this.saveContext(userId, context);
  }

  /**
   * Clear pending action
   */
  static async clearPendingAction(userId: string): Promise<void> {
    const context = await this.getContext(userId);
    
    if (context) {
      context.pendingAction = undefined;
      await this.saveContext(userId, context);
    }
  }

  /**
   * Clear entire session
   */
  static async clearContext(userId: string): Promise<void> {
    const key = getSessionKey(userId);
    await redis.del(key);
  }

  /**
   * Get recent messages (for LLM context)
   */
  static async getRecentMessages(
    userId: string,
    limit: number = 10
  ): Promise<ChatMessage[]> {
    const context = await this.getContext(userId);
    
    if (!context || !context.messages.length) {
      return [];
    }

    return context.messages.slice(-limit);
  }

  /**
   * Update current topic
   */
  static async setTopic(userId: string, topic: string): Promise<void> {
    const context = await this.getContext(userId);
    
    if (context) {
      context.currentTopic = topic;
      await this.saveContext(userId, context);
    }
  }

  /**
   * Extend session TTL (keep alive)
   */
  static async extendSession(userId: string): Promise<void> {
    const key = getSessionKey(userId);
    await redis.expire(key, SESSION_TTL);
  }

  /**
   * Merge user profile facts for lightweight short-term memory
   */
  static async setProfileFacts(
    userId: string,
    facts: Record<string, string>
  ): Promise<void> {
    if (Object.keys(facts).length === 0) return;

    let context = await this.getContext(userId);

    if (!context) {
      context = {
        messages: [],
        profileFacts: {},
        lastActivity: new Date().toISOString(),
      };
    }

    context.profileFacts = {
      ...(context.profileFacts || {}),
      ...facts,
    };

    await this.saveContext(userId, context);
  }

  /**
   * Fetch profile facts from session
   */
  static async getProfileFacts(userId: string): Promise<Record<string, string>> {
    const context = await this.getContext(userId);
    return context?.profileFacts || {};
  }
}
