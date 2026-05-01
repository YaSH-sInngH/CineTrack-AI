import OpenAI from 'openai';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini';

export class LLMService {
  /**
   * Generate chat completion
   */
  static async chat(
    messages: ChatCompletionMessageParam[],
    options?: {
      temperature?: number;
      maxTokens?: number;
      stream?: boolean;
    }
  ): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: CHAT_MODEL,
        messages,
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 500,
      });

      return response.choices[0].message.content || '';
    } catch (error) {
      console.error('Error in LLM chat:', error);
      throw error;
    }
  }

  /**
   * Generate structured JSON response
   */
  static async chatJSON<T = any>(
    messages: ChatCompletionMessageParam[],
    options?: {
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<T> {
    try {
      const response = await openai.chat.completions.create({
        model: CHAT_MODEL,
        messages,
        temperature: options?.temperature || 0.3,
        max_tokens: options?.maxTokens || 500,
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0].message.content || '{}';
      return JSON.parse(content);
    } catch (error) {
      console.error('Error in LLM JSON chat:', error);
      throw error;
    }
  }

  /**
   * Simple completion (for quick tasks)
   */
  static async complete(prompt: string): Promise<string> {
    return this.chat([
      { role: 'user', content: prompt }
    ]);
  }
}