export interface ChatContext {
  messages: ChatMessage[];
  currentTopic?: string;
  pendingAction?: PendingAction;
  profileFacts?: Record<string, string>;
  lastActivity: string; // ISO timestamp
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface PendingAction {
  type: 'confirmation' | 'clarification' | 'multi_step';
  context: any;
  question: string;
}
