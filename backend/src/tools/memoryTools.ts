import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { SemanticMemory } from '../memory/semanticMemory';

/**
 * Tool: Store User Memory
 */
export const createStoreMemoryTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'store_user_memory',
    description: 'Store important information about user\'s preferences or taste for future reference.',
    schema: z.object({
      memory: z.string().describe('The information to remember about the user'),
      type: z.enum(['taste', 'preference', 'summary'])
        .describe('Type of memory'),
    }),
    func: async ({ memory, type }) => {
      try {
        const vectorId = await SemanticMemory.storeMemory(userId, memory, {
          type: type as 'taste' | 'preference' | 'summary',
        });

        return JSON.stringify({
          success: true,
          message: 'Memory stored successfully',
          vectorId,
        });
      } catch (error: any) {
        return JSON.stringify({
          success: false,
          error: error.message,
        });
      }
    },
  });
};

/**
 * Tool: Retrieve Relevant Memories
 */
export const createRetrieveMemoriesTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'retrieve_user_memories',
    description: 'Retrieve relevant memories about user\'s taste and preferences for making recommendations.',
    schema: z.object({
      query: z.string().describe('What to search for in user\'s memories'),
      limit: z.number().default(3).describe('Number of memories to retrieve'),
    }),
    func: async ({ query, limit = 3 }) => {
      try {
        const memories = await SemanticMemory.searchMemories(userId, query, limit);

        const formattedMemories = memories.map((m) => ({
          text: m.metadata.text,
          type: m.metadata.type,
          relevance: m.score,
        }));

        return JSON.stringify({
          success: true,
          memories: formattedMemories,
          count: memories.length,
        });
      } catch (error: any) {
        return JSON.stringify({
          success: false,
          error: error.message,
        });
      }
    },
  });
};

/**
 * Create all memory tools for a user
 */
export const createMemoryTools = (userId: string) => {
  return [
    createStoreMemoryTool(userId),
    createRetrieveMemoriesTool(userId),
  ];
};