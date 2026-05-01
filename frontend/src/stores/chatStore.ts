import { create } from 'zustand';
import type { ChatMessage } from '../types';
import { chatService } from '../services/chat.service';
import { toast } from '../utils/toast';

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  isSending: boolean;
  
  // Actions
  loadHistory: () => Promise<void>;
  sendMessage: (message: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  addMessage: (message: ChatMessage) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isLoading: false,
  isSending: false,

  loadHistory: async () => {
    set({ isLoading: true });
    try {
      const messages = await chatService.getChatHistory();
      set({ messages, isLoading: false });
    } catch (error) {
      console.error('Failed to load chat history:', error);
      set({ isLoading: false });
    }
  },

  sendMessage: async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };

    // Add user message immediately
    set({ messages: [...get().messages, userMessage], isSending: true });

    try {
      const assistantResponse = await chatService.sendMessage(content);
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantResponse,
        createdAt: new Date().toISOString(),
      };

      set({ messages: [...get().messages, assistantMessage], isSending: false });
    } catch (error: any) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
      
      // Remove user message on error
      set({ 
        messages: get().messages.filter(m => m.id !== userMessage.id),
        isSending: false 
      });
    }
  },

  clearHistory: async () => {
    try {
      await chatService.clearHistory();
      set({ messages: [] });
      toast.success('Chat history cleared');
    } catch (error) {
      toast.error('Failed to clear history');
    }
  },

  addMessage: (message: ChatMessage) => {
    set({ messages: [...get().messages, message] });
  },
}));