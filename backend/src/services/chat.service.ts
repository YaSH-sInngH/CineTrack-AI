import { prisma } from '../config/db';
import { MediaAgent } from '../agents/mediaAgent';
import { SessionMemory } from '../memory/sessionMemory';

export class ChatService {
  /**
   * Process a chat message
   */
  static async processMessage(userId: string, message: string): Promise<string> {
    try {
      // Create agent instance
      const agent = new MediaAgent(userId);

      // Process message (supports pending-action follow-ups)
      const response = await agent.handleFollowUp(message);

      // Save to database (permanent record)
      await Promise.all([
        prisma.chatMessage.create({
          data: {
            userId,
            role: 'user',
            content: message,
          },
        }),
        prisma.chatMessage.create({
          data: {
            userId,
            role: 'assistant',
            content: response,
          },
        }),
      ]);

      return response;
    } catch (error) {
      console.error('Chat service error:', error);
      throw error;
    }
  }

  /**
   * Get chat history
   */
  static async getChatHistory(userId: string, limit: number = 50) {
    return prisma.chatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Clear chat history
   */
  static async clearChatHistory(userId: string): Promise<void> {
    await Promise.all([
      prisma.chatMessage.deleteMany({ where: { userId } }),
      SessionMemory.clearContext(userId),
    ]);
  }

  /**
   * Get conversation summary
   */
  static async getConversationSummary(userId: string): Promise<any> {
    const [totalMessages, sessionContext] = await Promise.all([
      prisma.chatMessage.count({ where: { userId } }),
      SessionMemory.getContext(userId),
    ]);

    return {
      totalMessages,
      currentSession: sessionContext
        ? {
            messageCount: sessionContext.messages.length,
            lastActivity: sessionContext.lastActivity,
            hasPendingAction: !!sessionContext.pendingAction,
          }
        : null,
    };
  }
}
