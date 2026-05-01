import { prisma } from '../config/db';
import { EpisodeProgress } from '@prisma/client';

export class EpisodeProgressRepository {
  /**
   * Mark episode as watched
   */
  static async markEpisodeWatched(
    userMediaId: string,
    seasonNumber: number,
    episodeNumber: number
  ): Promise<EpisodeProgress> {
    return prisma.episodeProgress.upsert({
      where: {
        userMediaId_seasonNumber_episodeNumber: {
          userMediaId,
          seasonNumber,
          episodeNumber,
        },
      },
      create: {
        userMediaId,
        seasonNumber,
        episodeNumber,
        watched: true,
        watchedAt: new Date(),
      },
      update: {
        watched: true,
        watchedAt: new Date(),
      },
    });
  }

  /**
   * Mark episode as unwatched
   */
  static async markEpisodeUnwatched(
    userMediaId: string,
    seasonNumber: number,
    episodeNumber: number
  ): Promise<EpisodeProgress> {
    return prisma.episodeProgress.update({
      where: {
        userMediaId_seasonNumber_episodeNumber: {
          userMediaId,
          seasonNumber,
          episodeNumber,
        },
      },
      data: {
        watched: false,
        watchedAt: null,
      },
    });
  }

  /**
   * Get episode progress for user media
   */
  static async getProgress(userMediaId: string): Promise<EpisodeProgress[]> {
    return prisma.episodeProgress.findMany({
      where: { userMediaId },
      orderBy: [{ seasonNumber: 'asc' }, { episodeNumber: 'asc' }],
    });
  }

  /**
   * Get progress for specific season
   */
  static async getSeasonProgress(
    userMediaId: string,
    seasonNumber: number
  ): Promise<EpisodeProgress[]> {
    return prisma.episodeProgress.findMany({
      where: {
        userMediaId,
        seasonNumber,
      },
      orderBy: { episodeNumber: 'asc' },
    });
  }

  /**
   * Bulk mark season as watched
   */
  static async markSeasonWatched(
    userMediaId: string,
    seasonNumber: number,
    totalEpisodes: number
  ): Promise<void> {
    const episodes = Array.from({ length: totalEpisodes }, (_, i) => ({
      userMediaId,
      seasonNumber,
      episodeNumber: i + 1,
      watched: true,
      watchedAt: new Date(),
    }));

    await prisma.episodeProgress.createMany({
      data: episodes,
      skipDuplicates: true,
    });
  }

  /**
   * Get watched episode count
   */
  static async getWatchedCount(userMediaId: string): Promise<number> {
    return prisma.episodeProgress.count({
      where: {
        userMediaId,
        watched: true,
      },
    });
  }

  /**
   * Get watched count for season
   */
  static async getSeasonWatchedCount(
    userMediaId: string,
    seasonNumber: number
  ): Promise<number> {
    return prisma.episodeProgress.count({
      where: {
        userMediaId,
        seasonNumber,
        watched: true,
      },
    });
  }

  /**
   * Delete all progress for user media
   */
  static async deleteAllProgress(userMediaId: string): Promise<void> {
    await prisma.episodeProgress.deleteMany({
      where: { userMediaId },
    });
  }
}