import { Request, Response } from 'express';
import { MediaService } from '../services/media.service';
import { TMDBService } from '../services/tmdb.service';
import { TVMazeService } from '../services/tvmaze.service';
import { UserMediaRepository } from '../repositories/userMedia.repo';
import { EpisodeProgressRepository } from '../repositories/episode.repo';
import { MediaRepository } from '../repositories/media.repo';
import { WatchStatus, MediaType } from '@prisma/client';

export class MediaController {
  /**
   * POST /api/media/add/movie
   * Add movie from TMDB to user's list
   */
  static async addMovie(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { tmdbId, status } = req.body;

      if (!tmdbId || !status) {
        return res.status(400).json({
          success: false,
          error: 'tmdbId and status are required',
        });
      }

      const result = await MediaService.addMovieFromTMDB(
        userId,
        parseInt(tmdbId),
        status as WatchStatus
      );

      res.status(201).json({
        success: true,
        data: result,
        message: 'Movie added successfully',
      });
    } catch (error: any) {
      console.error('Add movie error:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to add movie',
      });
    }
  }

  /**
   * POST /api/media/add/tv
   * Add TV show from TMDB to user's list
   */
  static async addTV(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { tmdbId, status } = req.body;

      if (!tmdbId || !status) {
        return res.status(400).json({
          success: false,
          error: 'tmdbId and status are required',
        });
      }

      const result = await MediaService.addTVFromTMDB(
        userId,
        parseInt(tmdbId),
        status as WatchStatus
      );

      res.status(201).json({
        success: true,
        data: result,
        message: 'TV show added successfully',
      });
    } catch (error: any) {
      console.error('Add TV error:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to add TV show',
      });
    }
  }

  /**
   * POST /api/media/add/anime
   * Add anime from AniList to user's list
   */
  static async addAnime(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { anilistId, status } = req.body;

      if (!anilistId || !status) {
        return res.status(400).json({
          success: false,
          error: 'anilistId and status are required',
        });
      }

      const result = await MediaService.addAnimeFromAniList(
        userId,
        parseInt(anilistId),
        status as WatchStatus
      );

      res.status(201).json({
        success: true,
        data: result,
        message: 'Anime added successfully',
      });
    } catch (error: any) {
      console.error('Add anime error:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to add anime',
      });
    }
  }

  /**
   * GET /api/media/my-list
   * Get all user's media (with optional filters)
   * Query params: status, mediaType
   */
  static async getMyList(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { status, mediaType } = req.query;

      if (status === 'favorite') {
        const favorites = await UserMediaRepository.getFavorites(
          userId,
          mediaType as MediaType | undefined
        );

        return res.status(200).json({
          success: true,
          data: favorites,
        });
      }

      const media = await MediaService.getUserMedia(
        userId,
        status as WatchStatus | undefined,
        mediaType as MediaType | undefined
      );

      res.status(200).json({
        success: true,
        data: media,
      });
    } catch (error: any) {
      console.error('Get my list error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get media list',
      });
    }
  }

  /**
   * GET /api/media/watching
   * Get user's watching list
   */
  static async getWatching(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { mediaType } = req.query;

      const media = await UserMediaRepository.getWatchingMedia(
        userId,
        mediaType as MediaType | undefined
      );

      const enriched = await Promise.all(
        media.map(async (item: any) => {
          const watchedEpisodes = await MediaController.calculateWatchedEpisodes(item);
          return {
            ...item,
            watchedEpisodes,
          };
        })
      );

      res.status(200).json({
        success: true,
        data: enriched,
      });
    } catch (error: any) {
      console.error('Get watching error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get watching list',
      });
    }
  }

  /**
   * GET /api/media/completed
   * Get user's completed list
   */
  static async getCompleted(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { mediaType } = req.query;

      const media = await UserMediaRepository.getCompletedMedia(
        userId,
        mediaType as MediaType | undefined
      );

      res.status(200).json({
        success: true,
        data: media,
      });
    } catch (error: any) {
      console.error('Get completed error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get completed list',
      });
    }
  }

  /**
   * GET /api/media/watchlist
   * Get user's watchlist
   */
  static async getWatchlist(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { mediaType } = req.query;

      const media = await UserMediaRepository.getWatchlist(
        userId,
        mediaType as MediaType | undefined
      );

      res.status(200).json({
        success: true,
        data: media,
      });
    } catch (error: any) {
      console.error('Get watchlist error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get watchlist',
      });
    }
  }

  /**
   * GET /api/media/dropped
   * Get user's dropped list
   */
  static async getDropped(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { mediaType } = req.query;

      const media = await UserMediaRepository.getDroppedMedia(
        userId,
        mediaType as MediaType | undefined
      );

      res.status(200).json({
        success: true,
        data: media,
      });
    } catch (error: any) {
      console.error('Get dropped error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get dropped list',
      });
    }
  }

  /**
   * GET /api/media/favorites
   * Get user's favorites
   */
  static async getFavorites(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { mediaType } = req.query;

      const media = await UserMediaRepository.getFavorites(
        userId,
        mediaType as MediaType | undefined
      );

      res.status(200).json({
        success: true,
        data: media,
      });
    } catch (error: any) {
      console.error('Get favorites error:', error);
      res.status(200).json({
        success: true,
        data: [],
      });
    }
  }

  /**
   * GET /api/media/stats
   * Get user's media statistics
   */
  static async getStats(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;

      const stats = await UserMediaRepository.getUserStats(userId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      console.error('Get stats error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get stats',
      });
    }
  }

  /**
   * PUT /api/media/:id/status
   * Update media status
   */
  static async updateStatus(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const mediaId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { status, currentSeason, currentEpisode, rating } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          error: 'status is required',
        });
      }

      if (status === 'favorite') {
        await UserMediaRepository.markFavorite(userId, String(mediaId));
        return res.status(200).json({
          success: true,
          message: 'Added to favorites',
        });
      }

      if (status === 'unfavorite') {
        await UserMediaRepository.unmarkFavorite(userId, String(mediaId));
        return res.status(200).json({
          success: true,
          message: 'Removed from favorites',
        });
      }

      const updated = await UserMediaRepository.updateUserMedia(
        userId,
        String(mediaId),
        {
          status: status as WatchStatus,
          currentSeason,
          currentEpisode,
          rating,
        }
      );

      res.status(200).json({
        success: true,
        data: updated,
        message: 'Status updated successfully',
      });
    } catch (error: any) {
      console.error('Update status error:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to update status',
      });
    }
  }

  /**
   * PUT /api/media/:id/progress
   * Update watch progress
   */
  static async updateProgress(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const mediaId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { currentSeason, currentEpisode, rating } = req.body;

      const updated = await UserMediaRepository.updateUserMedia(
        userId,
        String(mediaId),
        {
          currentSeason,
          currentEpisode,
          rating,
        }
      );

      res.status(200).json({
        success: true,
        data: updated,
        message: 'Progress updated successfully',
      });
    } catch (error: any) {
      console.error('Update progress error:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to update progress',
      });
    }
  }

  /**
   * DELETE /api/media/:id
   * Remove media from user's list
   */
  static async removeMedia(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const mediaId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      await UserMediaRepository.removeMediaFromUser(userId, String(mediaId));

      res.status(200).json({
        success: true,
        message: 'Media removed successfully',
      });
    } catch (error: any) {
      console.error('Remove media error:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to remove media',
      });
    }
  }

  /**
   * GET /api/media/search
   * Search all media types
   */
  static async searchMedia(req: Request, res: Response) {
    try {
      const { query } = req.query;

      if (!query || typeof query !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'query parameter is required',
        });
      }

      const results = await MediaService.searchAllMedia(query);

      res.status(200).json({
        success: true,
        data: results,
      });
    } catch (error: any) {
      console.error('Search media error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to search media',
      });
    }
  }

  /**
   * GET /api/media/:id
   * Get specific media details
   */
  static async getMediaDetails(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const mediaId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      // Get media from DB
      const media = await MediaRepository.findById(String(mediaId));

      if (!media) {
        return res.status(404).json({
          success: false,
          error: 'Media not found',
        });
      }

      // Get user's status for this media (if exists)
      const userMedia = await UserMediaRepository.getUserMedia(userId, String(mediaId));

      res.status(200).json({
        success: true,
        data: {
          ...media,
          userStatus: userMedia || null,
        },
      });
    } catch (error: any) {
      console.error('Get media details error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get media details',
      });
    }
  }

  /**
   * POST /api/media/:userMediaId/episode
   * Mark episode as watched
   */
  static async markEpisodeWatched(req: Request, res: Response) {
    try {
      const userMediaId = Array.isArray(req.params.userMediaId) ? req.params.userMediaId[0] : req.params.userMediaId;
      const { seasonNumber, episodeNumber } = req.body;

      if (!seasonNumber || !episodeNumber) {
        return res.status(400).json({
          success: false,
          error: 'seasonNumber and episodeNumber are required',
        });
      }

      const progress = await EpisodeProgressRepository.markEpisodeWatched(
        userMediaId,
        parseInt(seasonNumber),
        parseInt(episodeNumber)
      );

      res.status(200).json({
        success: true,
        data: progress,
        message: 'Episode marked as watched',
      });
    } catch (error: any) {
      console.error('Mark episode watched error:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to mark episode',
      });
    }
  }

  /**
   * GET /api/media/:userMediaId/progress
   * Get episode progress
   */
  static async getEpisodeProgress(req: Request, res: Response) {
    try {
      const userMediaId = Array.isArray(req.params.userMediaId) ? req.params.userMediaId[0] : req.params.userMediaId;

      const progress = await EpisodeProgressRepository.getProgress(userMediaId);

      res.status(200).json({
        success: true,
        data: progress,
      });
    } catch (error: any) {
      console.error('Get episode progress error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get episode progress',
      });
    }
  }

  private static async calculateWatchedEpisodes(item: any): Promise<number | null> {
    try {
      if (!item?.media || item.media.mediaType === 'movie') {
        return null;
      }

      const currentEpisode = item.currentEpisode || 0;
      const currentSeason = item.currentSeason || 1;
      const totalEpisodes = item.media.totalEpisodes || 0;
      if (currentEpisode <= 0) {
        return 0;
      }

      if (item.media.mediaType === 'tv' && currentSeason > 1 && item.media.tmdbId) {
        const details = await TMDBService.getTVDetails(item.media.tmdbId);
        const realSeasons = (details.seasons || []).filter((s) => s.season_number > 0);
        const maxKnownSeason =
          realSeasons.length > 0
            ? Math.max(...realSeasons.map((s) => s.season_number))
            : 0;

        // If user season indexing doesn't match provider season structure, avoid overshooting total.
        if (maxKnownSeason > 0 && currentSeason > maxKnownSeason) {
          const tvmazeWatched = await MediaController.calculateWatchedEpisodesFromTVMaze(
            item.media.title,
            currentSeason,
            currentEpisode,
            totalEpisodes
          );
          if (typeof tvmazeWatched === 'number') {
            return tvmazeWatched;
          }
          return totalEpisodes > 0 ? Math.min(totalEpisodes, currentEpisode) : currentEpisode;
        }

        const completedSeasonEpisodes = realSeasons
          .filter((s) => s.season_number < currentSeason)
          .reduce((sum, s) => sum + (s.episode_count || 0), 0);

        const currentSeasonMeta = realSeasons.find((s) => s.season_number === currentSeason);
        const clampedCurrentEpisode =
          currentSeasonMeta?.episode_count && currentSeasonMeta.episode_count > 0
            ? Math.min(currentEpisode, currentSeasonMeta.episode_count)
            : currentEpisode;

        const watched = completedSeasonEpisodes + clampedCurrentEpisode;
        return totalEpisodes > 0 ? Math.min(totalEpisodes, watched) : watched;
      }

      return totalEpisodes > 0 ? Math.min(totalEpisodes, currentEpisode) : currentEpisode;
    } catch {
      const fallbackEpisode = item?.currentEpisode || 0;
      const totalEpisodes = item?.media?.totalEpisodes || 0;
      return totalEpisodes > 0 ? Math.min(totalEpisodes, fallbackEpisode) : fallbackEpisode;
    }
  }

  private static async calculateWatchedEpisodesFromTVMaze(
    title: string,
    currentSeason: number,
    currentEpisode: number,
    totalEpisodes: number
  ): Promise<number | null> {
    try {
      const result = await TVMazeService.getBestShowWithEpisodes(title);
      const episodes = result?.episodes || [];
      if (!episodes.length) return null;

      const maxSeason = Math.max(...episodes.map((e) => e.season));
      if (currentSeason > maxSeason) {
        const cap = totalEpisodes > 0 ? totalEpisodes : episodes.length;
        return Math.min(cap, currentEpisode);
      }

      const completedSeasonEpisodes = episodes.filter((e) => e.season < currentSeason).length;
      const currentSeasonEpisodeCount = episodes.filter((e) => e.season === currentSeason).length;
      const clampedCurrentEpisode = Math.min(currentEpisode, currentSeasonEpisodeCount || currentEpisode);

      const watched = completedSeasonEpisodes + clampedCurrentEpisode;
      const cap = totalEpisodes > 0 ? totalEpisodes : episodes.length;
      return Math.min(cap, watched);
    } catch {
      return null;
    }
  }
}
