import { Request, Response } from 'express';
import { ChatService } from '../services/chat.service';

export class ChatController {
  /**
   * POST /api/chat/message
   * Send a chat message
   */
  static async sendMessage(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { message } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Message is required',
        });
      }

      // Process message
      const response = await ChatService.processMessage(userId, message);

      res.status(200).json({
        success: true,
        data: {
          userMessage: message,
          assistantResponse: response,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error: any) {
      console.error('Chat message error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process message',
      });
    }
  }

  /**
   * GET /api/chat/history
   * Get chat history
   */
  static async getHistory(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const limit = parseInt(req.query.limit as string) || 50;

      const history = await ChatService.getChatHistory(userId, limit);

      res.status(200).json({
        success: true,
        data: history.reverse(), // Return chronologically
      });
    } catch (error: any) {
      console.error('Get history error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get chat history',
      });
    }
  }

  /**
   * DELETE /api/chat/history
   * Clear chat history
   */
  static async clearHistory(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;

      await ChatService.clearChatHistory(userId);

      res.status(200).json({
        success: true,
        message: 'Chat history cleared',
      });
    } catch (error: any) {
      console.error('Clear history error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to clear chat history',
      });
    }
  }

  /**
   * GET /api/chat/summary
   * Get conversation summary
   */
  static async getSummary(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;

      const summary = await ChatService.getConversationSummary(userId);

      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error: any) {
      console.error('Get summary error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get conversation summary',
      });
    }
  }
}