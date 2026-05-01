import axios from 'axios';
import {
  TMDBMovie,
  TMDBMovieDetails,
  TMDBTVShow,
  TMDBTVDetails,
  TMDBSearchResult,
} from '../types/tmdb.types';
import dotenv from 'dotenv';
dotenv.config();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';

if (!TMDB_API_KEY) {
  throw new Error('TMDB_API_KEY must be defined in .env');
}

const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
  headers: {
    Authorization: `Bearer ${TMDB_API_KEY}`,
    'Content-Type': 'application/json',
  },
});

export class TMDBService {
  /**
   * Search for movies
   */
  static async searchMovies(query: string, page: number = 1): Promise<TMDBSearchResult> {
    try {
      const response = await tmdbClient.get('/search/movie', {
        params: { query, page },
      });
      return response.data;
    } catch (error) {
      console.error('TMDB search movies error:', error);
      throw new Error('Failed to search movies');
    }
  }

  /**
   * Get movie details by TMDB ID
   */
  static async getMovieDetails(tmdbId: number): Promise<TMDBMovieDetails> {
    try {
      const response = await tmdbClient.get(`/movie/${tmdbId}`);
      return response.data;
    } catch (error) {
      console.error('TMDB get movie details error:', error);
      throw new Error('Failed to get movie details');
    }
  }

  /**
   * Search for TV shows
   */
  static async searchTV(query: string, page: number = 1): Promise<TMDBSearchResult> {
    try {
      const response = await tmdbClient.get('/search/tv', {
        params: { query, page },
      });
      return response.data;
    } catch (error) {
      console.error('TMDB search TV error:', error);
      throw new Error('Failed to search TV shows');
    }
  }

  /**
   * Get TV show details by TMDB ID
   */
  static async getTVDetails(tmdbId: number): Promise<TMDBTVDetails> {
    try {
      const response = await tmdbClient.get(`/tv/${tmdbId}`);
      return response.data;
    } catch (error) {
      console.error('TMDB get TV details error:', error);
      throw new Error('Failed to get TV show details');
    }
  }

  /**
   * Get poster URL
   */
  static getPosterUrl(posterPath: string | null, size: string = 'w500'): string | null {
    if (!posterPath) return null;
    return `https://image.tmdb.org/t/p/${size}${posterPath}`;
  }

  /**
   * Get backdrop URL
   */
  static getBackdropUrl(backdropPath: string | null, size: string = 'w1280'): string | null {
    if (!backdropPath) return null;
    return `https://image.tmdb.org/t/p/${size}${backdropPath}`;
  }

  /**
   * Get trending movies
   */
  static async getTrendingMovies(timeWindow: 'day' | 'week' = 'week'): Promise<TMDBMovie[]> {
    try {
      const response = await tmdbClient.get(`/trending/movie/${timeWindow}`);
      return response.data.results;
    } catch (error) {
      console.error('TMDB get trending movies error:', error);
      throw new Error('Failed to get trending movies');
    }
  }

  /**
   * Get trending TV shows
   */
  static async getTrendingTV(timeWindow: 'day' | 'week' = 'week'): Promise<TMDBTVShow[]> {
    try {
      const response = await tmdbClient.get(`/trending/tv/${timeWindow}`);
      return response.data.results;
    } catch (error) {
      console.error('TMDB get trending TV error:', error);
      throw new Error('Failed to get trending TV shows');
    }
  }
}