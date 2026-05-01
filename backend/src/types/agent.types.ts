export enum UserIntent {
  WATCH_ACTIVITY = 'watch_activity',
  RECOMMENDATION = 'recommendation',
  QUERY = 'query',
  PREFERENCE = 'preference',
  UPDATE = 'update',
  CASUAL_CHAT = 'casual_chat',
}

export interface IntentEntities {
  mediaTitle?: string;
  mediaType?: 'movie' | 'tv' | 'anime';
  status?: 'watching' | 'completed' | 'watchlist' | 'dropped' | 'favorite' | 'on_hold'; // ✅ Added favorite & on_hold
  season?: number;
  episode?: number;
  genre?: string;
  rating?: number;
}

export interface IntentClassificationResult {
  intent: UserIntent;
  confidence: number;
  entities: IntentEntities;
  reasoning: string;
}

export interface ActionPlan {
  shouldAutoExecute: boolean;
  needsClarification: boolean;
  clarificationQuestion?: string;
  suggestedAction?: string;
  reasoning: string;
}

export interface AgentContext {
  userId: string;
  userMessage: string;
  conversationHistory: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
  userPreferences?: any;
  recentMedia?: any[];
  relevantMemories?: any[];
  profileFacts?: Record<string, string>;
}
