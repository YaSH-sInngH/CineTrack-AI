import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { MediaService } from '../services/media.service';
import { UserMediaRepository } from '../repositories/userMedia.repo';
import { WatchStatus, MediaType } from '@prisma/client';

/**
 * Tool: Add Movie
 */
export const createAddMovieTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'add_movie',
    description: 'Add a movie to the user\'s list. Use this when user says they watched/want to watch a movie.',
    schema: z.object({
      tmdbId: z.number().describe('The TMDB ID of the movie'),
      status: z.enum(['watching', 'completed', 'watchlist', 'dropped', 'on_hold'])
        .describe('The watch status'),
    }),
    func: async ({ tmdbId, status }) => {
      try {
        const result = await MediaService.addMovieFromTMDB(
          userId,
          tmdbId,
          status as WatchStatus
        );
        return JSON.stringify({
          success: true,
          message: `Added "${result.media.title}" to ${status} list`,
          media: {
            id: result.media.id,
            title: result.media.title,
            posterUrl: result.media.posterUrl,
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
 * Tool: Add TV Show
 */
export const createAddTVTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'add_tv_show',
    description: 'Add a TV show to the user\'s list. Use this when user mentions a TV series.',
    schema: z.object({
      tmdbId: z.number().describe('The TMDB ID of the TV show'),
      status: z.enum(['watching', 'completed', 'watchlist', 'dropped', 'on_hold'])
        .describe('The watch status'),
    }),
    func: async ({ tmdbId, status }) => {
      try {
        const result = await MediaService.addTVFromTMDB(
          userId,
          tmdbId,
          status as WatchStatus
        );
        return JSON.stringify({
          success: true,
          message: `Added "${result.media.title}" to ${status} list`,
          media: {
            id: result.media.id,
            title: result.media.title,
            seasons: result.media.totalSeasons,
            episodes: result.media.totalEpisodes,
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
 * Tool: Add Anime
 */
export const createAddAnimeTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'add_anime',
    description: 'Add an anime to the user\'s list. Use this when user mentions an anime.',
    schema: z.object({
      anilistId: z.number().describe('The AniList ID of the anime'),
      status: z.enum(['watching', 'completed', 'watchlist', 'dropped', 'on_hold'])
        .describe('The watch status'),
    }),
    func: async ({ anilistId, status }) => {
      try {
        const result = await MediaService.addAnimeFromAniList(
          userId,
          anilistId,
          status as WatchStatus
        );
        return JSON.stringify({
          success: true,
          message: `Added "${result.media.title}" to ${status} list`,
          media: {
            id: result.media.id,
            title: result.media.title,
            episodes: result.media.totalEpisodes,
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
 * Tool: Search Media
 */
export const createSearchMediaTool = () => {
  return new DynamicStructuredTool({
    name: 'search_media',
    description: 'Search for movies, TV shows, or anime across all platforms. Returns TMDB IDs for movies/TV and AniList IDs for anime.',
    schema: z.object({
      query: z.string().describe('The search query (movie/show/anime title)'),
    }),
    func: async ({ query }) => {
      try {
        const results = await MediaService.searchAllMedia(query);
        
        // Format results with IDs
        const formattedResults = {
          movies: results.movies.slice(0, 5).map((m: any) => ({
            tmdbId: m.id,
            title: m.title,
            year: m.release_date?.split('-')[0],
          })),
          tvShows: results.tvShows.slice(0, 5).map((tv: any) => ({
            tmdbId: tv.id,
            title: tv.name,
            year: tv.first_air_date?.split('-')[0],
          })),
          anime: results.anime.slice(0, 5).map((a: any) => ({
            anilistId: a.id,
            title: a.title.english || a.title.romaji,
            episodes: a.episodes,
          })),
        };

        return JSON.stringify({
          success: true,
          results: formattedResults,
          message: `Found ${formattedResults.movies.length} movies, ${formattedResults.tvShows.length} TV shows, ${formattedResults.anime.length} anime`,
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
 * Tool: Get User's Media List
 */
export const createGetUserMediaTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'get_user_media',
    description: 'Get user\'s media list filtered by status (watching, completed, watchlist, etc.) and/or media type.',
    schema: z.object({
      status: z.enum(['watching', 'completed', 'watchlist', 'dropped', 'on_hold'])
        .optional()
        .describe('Filter by watch status'),
      mediaType: z.enum(['movie', 'tv', 'anime'])
        .optional()
        .describe('Filter by media type'),
    }),
    func: async ({ status, mediaType }) => {
      try {
        const media = await MediaService.getUserMedia(
          userId,
          status as WatchStatus | undefined,
          mediaType as MediaType | undefined
        );

        const formattedMedia = media.map((item: any) => ({
          mediaId: item.media.id,
          title: item.media.title,
          type: item.media.mediaType,
          status: item.status,
          currentProgress: item.currentSeason
            ? `S${item.currentSeason}E${item.currentEpisode || 1}`
            : item.currentEpisode
            ? `Episode ${item.currentEpisode}`
            : 'Not started',
          rating: item.rating,
        }));

        return JSON.stringify({
          success: true,
          count: formattedMedia.length,
          media: formattedMedia,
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
 * Tool: Update Media Status
 */
export const createUpdateStatusTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'update_media_status',
    description: 'Update the watch status of a media item. Use when user wants to move something between lists.',
    schema: z.object({
      mediaId: z.string().describe('The internal media ID (not TMDB/AniList ID)'),
      status: z.enum(['watching', 'completed', 'watchlist', 'dropped', 'on_hold'])
        .describe('The new watch status'),
    }),
    func: async ({ mediaId, status }) => {
      try {
        const updated = await UserMediaRepository.updateUserMedia(
          userId,
          mediaId,
          { status: status as WatchStatus }
        );

        return JSON.stringify({
          success: true,
          message: `Updated "${updated.media.title}" to ${status}`,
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
 * Tool: Update Watch Progress
 */
export const createUpdateProgressTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'update_watch_progress',
    description: 'Update the watch progress (season, episode, rating) for a TV show or anime.',
    schema: z.object({
      mediaId: z.string().describe('The internal media ID'),
      currentSeason: z.number().optional().describe('Current season number'),
      currentEpisode: z.number().optional().describe('Current episode number'),
      rating: z.number().min(1).max(10).optional().describe('User rating (1-10)'),
    }),
    func: async ({ mediaId, currentSeason, currentEpisode, rating }) => {
      try {
        const updated = await UserMediaRepository.updateUserMedia(
          userId,
          mediaId,
          { currentSeason, currentEpisode, rating }
        );

        return JSON.stringify({
          success: true,
          message: `Updated progress for "${updated.media.title}"`,
          progress: {
            season: updated.currentSeason,
            episode: updated.currentEpisode,
            rating: updated.rating,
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
 * Tool: Mark Favorite
 */
export const createMarkFavoriteTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'mark_favorite',
    description: 'Mark a media item as favorite without changing watch status.',
    schema: z.object({
      mediaId: z.string().describe('The internal media ID'),
    }),
    func: async ({ mediaId }) => {
      try {
        await UserMediaRepository.markFavorite(userId, mediaId);
        return JSON.stringify({
          success: true,
          message: 'Marked as favorite',
        });
      } catch (error: any) {
        console.error('mark_favorite tool error:', error);
        const safeError =
          error?.message === 'FAVORITES_FEATURE_NOT_READY'
            ? 'I cannot perform this action right now. Please try again after some time.'
            : 'I cannot perform this action right now. Please try again after some time.';
        return JSON.stringify({
          success: false,
          error: safeError,
        });
      }
    },
  });
};

/**
 * Tool: Unmark Favorite
 */
export const createUnmarkFavoriteTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'unmark_favorite',
    description: 'Remove a media item from favorites without changing watch status.',
    schema: z.object({
      mediaId: z.string().describe('The internal media ID'),
    }),
    func: async ({ mediaId }) => {
      try {
        await UserMediaRepository.unmarkFavorite(userId, mediaId);
        return JSON.stringify({
          success: true,
          message: 'Removed from favorites',
        });
      } catch (error: any) {
        console.error('unmark_favorite tool error:', error);
        return JSON.stringify({
          success: false,
          error: 'I cannot perform this action right now. Please try again after some time.',
        });
      }
    },
  });
};

/**
 * Tool: Get Favorites
 */
export const createGetFavoritesTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'get_favorites',
    description: 'Get favorite media list (independent of watch status).',
    schema: z.object({
      mediaType: z.enum(['movie', 'tv', 'anime'])
        .optional()
        .describe('Filter by media type'),
    }),
    func: async ({ mediaType }) => {
      try {
        const media = await UserMediaRepository.getFavorites(
          userId,
          mediaType as MediaType | undefined
        );

        const formattedMedia = media.map((item: any) => ({
          mediaId: item.media.id,
          title: item.media.title,
          type: item.media.mediaType,
          status: item.status,
          currentProgress: item.currentSeason
            ? `S${item.currentSeason}E${item.currentEpisode || 1}`
            : item.currentEpisode
            ? `Episode ${item.currentEpisode}`
            : 'Not started',
          rating: item.rating,
          favorite: true,
        }));

        return JSON.stringify({
          success: true,
          count: formattedMedia.length,
          media: formattedMedia,
        });
      } catch (error: any) {
        console.error('get_favorites tool error:', error);
        return JSON.stringify({
          success: false,
          error: 'I cannot perform this action right now. Please try again after some time.',
        });
      }
    },
  });
};

/**
 * Tool: Get User Stats
 */
export const createGetStatsTool = (userId: string) => {
  return new DynamicStructuredTool({
    name: 'get_user_stats',
    description: 'Get user\'s watching statistics (total media, counts by status).',
    schema: z.object({}),
    func: async () => {
      try {
        const stats = await UserMediaRepository.getUserStats(userId);

        return JSON.stringify({
          success: true,
          stats,
          message: `You have ${stats.total} items total: ${stats.watching} watching, ${stats.completed} completed, ${stats.watchlist} in watchlist`,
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
 * Create all media tools for a user
 */
export const createMediaTools = (userId: string) => {
  return [
    createAddMovieTool(userId),
    createAddTVTool(userId),
    createAddAnimeTool(userId),
    createSearchMediaTool(),
    createGetUserMediaTool(userId),
    createUpdateStatusTool(userId),
    createUpdateProgressTool(userId),
    createMarkFavoriteTool(userId),
    createUnmarkFavoriteTool(userId),
    createGetFavoritesTool(userId),
    createGetStatsTool(userId),
  ];
};
