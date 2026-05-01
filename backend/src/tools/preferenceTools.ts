import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { UserRepository } from '../repositories/user.repo';

/**
 * Tool: Get User Preferences
 */
export const createGetPreferencesTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'get_user_preferences',
    description: 'Get user\'s media preferences (favorite genres, dislikes, etc.)',
    schema: z.object({}),
    func: async () => {
      try {
        const preferences = await UserRepository.getPreferences(userId);

        if (!preferences) {
          return JSON.stringify({
            success: true,
            message: 'No preferences set yet',
            preferences: null,
          });
        }

        return JSON.stringify({
          success: true,
          preferences: {
            preferredGenres: preferences.preferredGenres,
            dislikedGenres: preferences.dislikedGenres,
            prefersAnime: preferences.prefersAnime,
            prefersMovies: preferences.prefersMovies,
            prefersSeries: preferences.prefersSeries,
          },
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
 * Tool: Update User Preferences
 */
export const createUpdatePreferencesTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'update_user_preferences',
    description: 'Update user\'s media preferences based on what they tell you they like or dislike.',
    schema: z.object({
      preferredGenres: z.array(z.string()).optional()
        .describe('Genres the user likes'),
      dislikedGenres: z.array(z.string()).optional()
        .describe('Genres the user dislikes'),
      prefersAnime: z.boolean().optional()
        .describe('Whether user prefers anime'),
      prefersMovies: z.boolean().optional()
        .describe('Whether user prefers movies'),
      prefersSeries: z.boolean().optional()
        .describe('Whether user prefers TV series'),
    }),
    func: async ({ preferredGenres, dislikedGenres, prefersAnime, prefersMovies, prefersSeries }) => {
      try {
        const updated = await UserRepository.upsertPreferences(userId, {
          preferredGenres,
          dislikedGenres,
          prefersAnime,
          prefersMovies,
          prefersSeries,
        });

        return JSON.stringify({
          success: true,
          message: 'Preferences updated successfully',
          preferences: updated,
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
 * Create all preference tools for a user
 */
export const createPreferenceTools = (userId: string) => {
  return [
    createGetPreferencesTool(userId),
    createUpdatePreferencesTool(userId),
  ];
};