import { prisma } from '../config/db';
import { Media, MediaType } from '@prisma/client';
import { CreateMediaInput } from '../types/media.types';

export class MediaRepository {
  /**
   * Create or find media by TMDB ID
   */
  static async findOrCreateByTmdb(
    tmdbId: number,
    mediaType: MediaType,
    data: CreateMediaInput
  ): Promise<Media> {
    // Try to find existing
    const existing = await prisma.media.findFirst({
      where: {
        tmdbId,
        mediaType,
      },
    });

    if (existing) {
      return existing;
    }

    // Create new
    return prisma.media.create({
      data: {
        ...data,
        tmdbId,
        mediaType,
      },
    });
  }

  /**
   * Create or find media by AniList ID
   */
  static async findOrCreateByAnilist(
    anilistId: number,
    data: CreateMediaInput
  ): Promise<Media> {
    // Try to find existing
    const existing = await prisma.media.findFirst({
      where: {
        anilistId,
        mediaType: 'anime',
      },
    });

    if (existing) {
      return existing;
    }

    // Create new
    return prisma.media.create({
      data: {
        ...data,
        anilistId,
        mediaType: 'anime',
      },
    });
  }

  /**
   * Find media by ID
   */
  static async findById(mediaId: string): Promise<Media | null> {
    return prisma.media.findUnique({
      where: { id: mediaId },
    });
  }

  /**
   * Search media by title
   */
  static async searchByTitle(
    title: string,
    mediaType?: MediaType
  ): Promise<Media[]> {
    return prisma.media.findMany({
      where: {
        title: {
          contains: title,
          mode: 'insensitive',
        },
        ...(mediaType && { mediaType }),
      },
      take: 20,
    });
  }

  /**
   * Get all media (with pagination)
   */
  static async getAll(
    page: number = 1,
    limit: number = 20,
    mediaType?: MediaType
  ): Promise<{ media: Media[]; total: number }> {
    const skip = (page - 1) * limit;

    const [media, total] = await Promise.all([
      prisma.media.findMany({
        where: mediaType ? { mediaType } : undefined,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.media.count({
        where: mediaType ? { mediaType } : undefined,
      }),
    ]);

    return { media, total };
  }

  /**
   * Update media
   */
  static async update(
    mediaId: string,
    data: Partial<CreateMediaInput>
  ): Promise<Media> {
    return prisma.media.update({
      where: { id: mediaId },
      data,
    });
  }

  /**
   * Delete media
   */
  static async delete(mediaId: string): Promise<Media> {
    return prisma.media.delete({
      where: { id: mediaId },
    });
  }
}