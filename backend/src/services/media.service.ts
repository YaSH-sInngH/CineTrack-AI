import { MediaRepository } from '../repositories/media.repo';
import { UserMediaRepository } from '../repositories/userMedia.repo';
import { TMDBService } from './tmdb.service';
import { AniListService } from './anilist.service';
import { MediaType, WatchStatus } from '@prisma/client';
import { CreateMediaInput } from '../types/media.types';

export class MediaService {
  /**
   * Add movie from TMDB to user's list
   */
  static async addMovieFromTMDB(
    userId: string,
    tmdbId: number,
    status: WatchStatus
  ) {
    // Get movie details from TMDB
    const movieDetails = await TMDBService.getMovieDetails(tmdbId);

    // Create or find media in our DB
    const media = await MediaRepository.findOrCreateByTmdb(
      tmdbId,
      'movie',
      {
        title: movieDetails.title,
        mediaType: 'movie',
        tmdbId,
        releaseYear: movieDetails.release_date
          ? new Date(movieDetails.release_date).getFullYear()
          : undefined,
        posterUrl: TMDBService.getPosterUrl(movieDetails.poster_path) ?? undefined,
        genres: movieDetails.genres.map((g) => g.name),
      }
    );

    // Check if user already has this media
    const existing = await UserMediaRepository.getUserMedia(userId, media.id);
    if (existing) {
      throw new Error('You already have this movie in your list');
    }

    // Add to user's list
    const userMedia = await UserMediaRepository.addMediaToUser(userId, {
      mediaId: media.id,
      status,
    });

    return { media, userMedia };
  }

  /**
   * Add TV show from TMDB to user's list
   */
  static async addTVFromTMDB(
    userId: string,
    tmdbId: number,
    status: WatchStatus
  ) {
    // Get TV details from TMDB
    const tvDetails = await TMDBService.getTVDetails(tmdbId);

    // Create or find media in our DB
    const media = await MediaRepository.findOrCreateByTmdb(
      tmdbId,
      'tv',
      {
        title: tvDetails.name,
        mediaType: 'tv',
        tmdbId,
        totalSeasons: tvDetails.number_of_seasons,
        totalEpisodes: tvDetails.number_of_episodes,
        releaseYear: tvDetails.first_air_date
          ? new Date(tvDetails.first_air_date).getFullYear()
          : undefined,
        posterUrl: TMDBService.getPosterUrl(tvDetails.poster_path) ?? undefined,
        genres: tvDetails.genres.map((g) => g.name),
      }
    );

    // Check if user already has this media
    const existing = await UserMediaRepository.getUserMedia(userId, media.id);
    if (existing) {
      throw new Error('You already have this TV show in your list');
    }

    // Add to user's list
    const userMedia = await UserMediaRepository.addMediaToUser(userId, {
      mediaId: media.id,
      status,
      currentSeason: status === 'watching' ? 1 : undefined,
      currentEpisode: status === 'watching' ? 1 : undefined,
    });

    return { media, userMedia };
  }

  /**
   * Add anime from AniList to user's list
   */
  static async addAnimeFromAniList(
    userId: string,
    anilistId: number,
    status: WatchStatus
  ) {
    // Get anime details from AniList
    const animeDetails = await AniListService.getAnimeDetails(anilistId);

    // Create or find media in our DB
    const media = await MediaRepository.findOrCreateByAnilist(
      anilistId,
      {
        title: AniListService.getTitle(animeDetails),
        mediaType: 'anime',
        anilistId,
        totalEpisodes: animeDetails.episodes || undefined,
        releaseYear: animeDetails.seasonYear || undefined,
        posterUrl: animeDetails.coverImage.large,
        genres: animeDetails.genres,
      }
    );

    // Check if user already has this media
    const existing = await UserMediaRepository.getUserMedia(userId, media.id);
    if (existing) {
      throw new Error('You already have this anime in your list');
    }

    // Add to user's list
    const userMedia = await UserMediaRepository.addMediaToUser(userId, {
      mediaId: media.id,
      status,
      currentEpisode: status === 'watching' ? 1 : undefined,
    });

    return { media, userMedia };
  }

  /**
   * Search all media types with error handling
   */
  static async searchAllMedia(query: string) {
    // Search all in parallel but handle individual failures
    const results = await Promise.allSettled([
      TMDBService.searchMovies(query),
      TMDBService.searchTV(query),
      AniListService.searchAnime(query),
    ]);

    // Extract successful results
    const movies = results[0].status === 'fulfilled' ? results[0].value.results : [];
    const tvShows = results[1].status === 'fulfilled' ? results[1].value.results : [];
    const anime = results[2].status === 'fulfilled' ? results[2].value : [];

    // Log any failures
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        const source = ['TMDB Movies', 'TMDB TV', 'AniList'][index];
        console.warn(`${source} search failed:`, result.reason.message);
      }
    });

    return {
      movies: movies.slice(0, 10),
      tvShows: tvShows.slice(0, 10),
      anime: anime.slice(0, 10),
    };
  }

  /**
   * Get user's media by status and type
   */
  static async getUserMedia(
    userId: string,
    status?: WatchStatus,
    mediaType?: MediaType
  ) {
    if (status) {
      return UserMediaRepository.getUserMediaByStatus(userId, status, mediaType);
    }
    return UserMediaRepository.getAllUserMedia(userId, mediaType);
  }
}