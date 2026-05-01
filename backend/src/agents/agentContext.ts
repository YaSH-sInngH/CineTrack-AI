import { AgentContext } from '../types/agent.types';
import { UserRepository } from '../repositories/user.repo';
import { UserMediaRepository } from '../repositories/userMedia.repo';
import { SessionMemory } from '../memory/sessionMemory';
import { SemanticMemory } from '../memory/semanticMemory';

export class AgentContextBuilder {
  static async buildContext(
    userId: string,
    userMessage: string
  ): Promise<AgentContext> {
    try {
      const [preferences, recentMedia, sessionContext, relevantMemories] =
        await Promise.all([
          UserRepository.getPreferences(userId),
          UserMediaRepository.getWatchingMedia(userId),
          SessionMemory.getContext(userId),
          SemanticMemory.searchMemories(userId, userMessage, 3).catch(() => []),
        ]);

      // Only use recent messages (last 5) to avoid context pollution
      const recentMessages = (sessionContext?.messages || []).slice(-5);

      return {
        userId,
        userMessage,
        conversationHistory: recentMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        userPreferences: preferences,
        recentMedia: recentMedia.slice(0, 5).map((m: any) => ({
          title: m.media.title,
          type: m.media.mediaType,
          status: m.status,
          currentProgress: m.currentSeason
            ? `S${m.currentSeason}E${m.currentEpisode}`
            : m.currentEpisode
            ? `E${m.currentEpisode}`
            : null,
        })),
        relevantMemories: relevantMemories.map((m) => ({
          text: m.metadata.text,
          relevance: m.score,
        })),
        profileFacts: sessionContext?.profileFacts || {},
      };
    } catch (error) {
      console.error('Error building agent context:', error);
      return {
        userId,
        userMessage,
        conversationHistory: [],
      };
    }
  }

  static formatContextForPrompt(context: AgentContext): string {
    let formatted = '';

    if (context.userPreferences) {
      const genres = context.userPreferences.preferredGenres;
      if (genres?.length > 0) {
        formatted += `User likes: ${genres.join(', ')}\n`;
      }
    }

    if (context.recentMedia && context.recentMedia.length > 0) {
      formatted += `Currently watching:\n`;
      context.recentMedia.forEach((m) => {
        formatted += `- ${m.title} (${m.type})${m.currentProgress ? ` at ${m.currentProgress}` : ''}\n`;
      });
      formatted += '\n';
    }

    if (context.profileFacts && Object.keys(context.profileFacts).length > 0) {
      formatted += 'User facts:\n';
      Object.entries(context.profileFacts).forEach(([key, value]) => {
        formatted += `- ${key}: ${value}\n`;
      });
      formatted += '\n';
    }

    if (context.relevantMemories && context.relevantMemories.length > 0) {
      formatted += 'Relevant long-term memories:\n';
      context.relevantMemories.forEach((m: any) => {
        formatted += `- ${m.text}\n`;
      });
      formatted += '\n';
    }

    // Only include last 3 messages to avoid confusion
    if (context.conversationHistory.length > 0) {
      formatted += `Recent conversation:\n`;
      context.conversationHistory.slice(-3).forEach((msg) => {
        formatted += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
      });
    }

    return formatted;
  }
}
