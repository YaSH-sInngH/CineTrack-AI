import { api } from './api';
import type { ChatMessage, ApiResponse } from '../types';

export const chatService = {
  async sendMessage(message: string): Promise<string> {
    const response = await api.post<ApiResponse<{ userMessage: string; assistantResponse: string }>>('/chat/message', { 
      message 
    });
    return response.data.data!.assistantResponse;
  },

  async getChatHistory(limit: number = 50): Promise<ChatMessage[]> {
    const response = await api.get<ApiResponse<ChatMessage[]>>('/chat/history', {
      params: { limit },
    });
    return response.data.data!;
  },

  async clearHistory(): Promise<void> {
    await api.delete('/chat/history');
  },

  async getSummary() {
    const response = await api.get<ApiResponse<any>>('/chat/summary');
    return response.data.data;
  },
};