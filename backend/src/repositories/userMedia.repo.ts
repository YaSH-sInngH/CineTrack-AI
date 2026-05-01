import { prisma } from '../config/db';
import { UserMedia, WatchStatus, MediaType, Media } from '@prisma/client';
import { AddMediaToUserInput, UpdateUserMediaInput } from '../types/media.types';

// Define UserMedia with Media relation
export type UserMediaWithMedia = UserMedia & {
  media: Media;
};

export class UserMediaRepository {
  static readonly LIST_STATUSES: WatchStatus[] = ['watching', 'completed', 'watchlist', 'dropped', 'on_hold'];

  private static isFavoritesTableMissing(error: any): boolean {
    return (
      error?.code === 'P2021' ||
      (typeof error?.message === 'string' &&
        error.message.includes('user_media_favorites') &&
        error.message.includes('does not exist'))
    );
  }

  /**
   * Add media to user's list
   */
  static async addMediaToUser(
    userId: string,
    input: AddMediaToUserInput
  ): Promise<UserMediaWithMedia> {
    const now = new Date();

    return prisma.userMedia.create({
      data: {
        userId,
        mediaId: input.mediaId,
        status: input.status,
        currentSeason: input.currentSeason,
        currentEpisode: input.currentEpisode,
        rating: input.rating,
        startedAt: input.status === 'watching' ? now : null,
        completedAt: input.status === 'completed' ? now : null,
      },
      include: {
        media: true,
      },
    }) as Promise<UserMediaWithMedia>;
  }

  /**
   * Update user media
   */
  static async updateUserMedia(
    userId: string,
    mediaId: string,
    input: UpdateUserMediaInput
  ): Promise<UserMediaWithMedia> {
    const now = new Date();
    const updateData: any = { ...input };

    // Auto-set timestamps based on status
    if (input.status === 'watching' && !updateData.startedAt) {
      updateData.startedAt = now;
    }
    if (input.status === 'completed') {
      updateData.completedAt = now;
    }

    return prisma.userMedia.update({
      where: {
        userId_mediaId: {
          userId,
          mediaId,
        },
      },
      data: updateData,
      include: {
        media: true,
      },
    }) as Promise<UserMediaWithMedia>;
  }

  /**
   * Remove media from user's list
   */
  static async removeMediaFromUser(
    userId: string,
    mediaId: string
  ): Promise<UserMedia> {
    return prisma.userMedia.delete({
      where: {
        userId_mediaId: {
          userId,
          mediaId,
        },
      },
    });
  }

  /**
   * Get user media by status
   */
  static async getUserMediaByStatus(
    userId: string,
    status: WatchStatus,
    mediaType?: MediaType
  ): Promise<UserMediaWithMedia[]> {
    return prisma.userMedia.findMany({
      where: {
        userId,
        status,
        ...(mediaType && {
          media: {
            mediaType,
          },
        }),
      },
      include: {
        media: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    }) as Promise<UserMediaWithMedia[]>;
  }

  /**
   * Get all user media
   */
  static async getAllUserMedia(
    userId: string,
    mediaType?: MediaType
  ): Promise<UserMediaWithMedia[]> {
    return prisma.userMedia.findMany({
      where: {
        userId,
        ...(mediaType && {
          media: {
            mediaType,
          },
        }),
      },
      include: {
        media: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    }) as Promise<UserMediaWithMedia[]>;
  }

  /**
   * Get specific user media
   */
  static async getUserMedia(
    userId: string,
    mediaId: string
  ): Promise<UserMediaWithMedia | null> {
    return prisma.userMedia.findUnique({
      where: {
        userId_mediaId: {
          userId,
          mediaId,
        },
      },
      include: {
        media: true,
      },
    }) as Promise<UserMediaWithMedia | null>;
  }

  /**
   * Check if user has media
   */
  static async userHasMedia(
    userId: string,
    mediaId: string
  ): Promise<boolean> {
    const count = await prisma.userMedia.count({
      where: {
        userId,
        mediaId,
      },
    });
    return count > 0;
  }

  /**
   * Get user's completed media
   */
  static async getCompletedMedia(
    userId: string,
    mediaType?: MediaType
  ): Promise<UserMediaWithMedia[]> {
    return this.getUserMediaByStatus(userId, 'completed', mediaType);
  }

  /**
   * Get user's watching media
   */
  static async getWatchingMedia(
    userId: string,
    mediaType?: MediaType
  ): Promise<UserMediaWithMedia[]> {
    return this.getUserMediaByStatus(userId, 'watching', mediaType);
  }

  /**
   * Get user's watchlist
   */
  static async getWatchlist(
    userId: string,
    mediaType?: MediaType
  ): Promise<UserMediaWithMedia[]> {
    return this.getUserMediaByStatus(userId, 'watchlist', mediaType);
  }

  /**
   * Get user's dropped media
   */
  static async getDroppedMedia(
    userId: string,
    mediaType?: MediaType
  ): Promise<UserMediaWithMedia[]> {
    return this.getUserMediaByStatus(userId, 'dropped', mediaType);
  }

  /**
   * Get user's favorites
   */
  static async getFavorites(
    userId: string,
    mediaType?: MediaType
  ): Promise<UserMediaWithMedia[]> {
    try {
      return prisma.userMedia.findMany({
        where: {
          userId,
          favorites: {
            some: {
              userId,
            },
          },
          ...(mediaType && {
            media: {
              mediaType,
            },
          }),
        },
        include: {
          media: true,
        },
        orderBy: {
          updatedAt: 'desc',
        },
      }) as Promise<UserMediaWithMedia[]>;
    } catch (error: any) {
      if (this.isFavoritesTableMissing(error)) {
        return [];
      }
      throw error;
    }
  }

  static async markFavorite(userId: string, mediaId: string): Promise<void> {
    try {
      await prisma.userMediaFavorite.upsert({
        where: {
          userId_mediaId: {
            userId,
            mediaId,
          },
        },
        create: {
          userId,
          mediaId,
        },
        update: {},
      });
    } catch (error: any) {
      if (this.isFavoritesTableMissing(error)) {
        throw new Error('FAVORITES_FEATURE_NOT_READY');
      }
      throw error;
    }
  }

  static async unmarkFavorite(userId: string, mediaId: string): Promise<void> {
    try {
      await prisma.userMediaFavorite.deleteMany({
        where: { userId, mediaId },
      });
    } catch (error: any) {
      if (this.isFavoritesTableMissing(error)) {
        return;
      }
      throw error;
    }
  }

  static async isFavorite(userId: string, mediaId: string): Promise<boolean> {
    try {
      const favorite = await prisma.userMediaFavorite.findUnique({
        where: {
          userId_mediaId: {
            userId,
            mediaId,
          },
        },
      });

      return !!favorite;
    } catch (error: any) {
      if (this.isFavoritesTableMissing(error)) {
        return false;
      }
      throw error;
    }
  }

  static async findUserMediaByTitle(
    userId: string,
    title: string,
    mediaType?: MediaType
  ): Promise<UserMediaWithMedia | null> {
    return prisma.userMedia.findFirst({
      where: {
        userId,
        media: {
          title: {
            equals: title,
            mode: 'insensitive',
          },
          ...(mediaType ? { mediaType } : {}),
        },
      },
      include: {
        media: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    }) as Promise<UserMediaWithMedia | null>;
  }

  /**
   * Get stats for user
   */
  static async getUserStats(userId: string) {
    const [
      totalMedia,
      watching,
      completed,
      watchlist,
      dropped,
      favorites,
    ] = await Promise.all([
      prisma.userMedia.count({ where: { userId } }),
      prisma.userMedia.count({ where: { userId, status: 'watching' } }),
      prisma.userMedia.count({ where: { userId, status: 'completed' } }),
      prisma.userMedia.count({ where: { userId, status: 'watchlist' } }),
      prisma.userMedia.count({ where: { userId, status: 'dropped' } }),
      prisma.userMediaFavorite.count({ where: { userId } }).catch((error: any) => {
        if (this.isFavoritesTableMissing(error)) return 0;
        throw error;
      }),
    ]);

    return {
      total: totalMedia,
      watching,
      completed,
      watchlist,
      dropped,
      favorites,
    };
  }
}
