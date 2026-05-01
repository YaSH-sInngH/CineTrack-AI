import axios from 'axios';
import { AniListAnime, AniListSearchResult } from '../types/anilist.types';

const ANILIST_API_URL = 'https://graphql.anilist.co';

export class AniListService {
  /**
   * Search for anime
   */
  static async searchAnime(query: string, page: number = 1): Promise<AniListAnime[]> {
    try {
      const graphqlQuery = `
        query ($search: String, $page: Int) {
          Page(page: $page, perPage: 20) {
            pageInfo {
              total
              currentPage
              lastPage
              hasNextPage
            }
            media(search: $search, type: ANIME) {
              id
              title {
                romaji
                english
                native
              }
              description
              coverImage {
                large
                medium
              }
              bannerImage
              genres
              episodes
              status
              seasonYear
              averageScore
              format
            }
          }
        }
      `;

      const response = await axios.post<AniListSearchResult>(ANILIST_API_URL, {
        query: graphqlQuery,
        variables: { search: query, page },
      });

      return response.data.data.Page.media;
    } catch (error) {
      console.error('AniList search error:', error);
      throw new Error('Failed to search anime');
    }
  }

  /**
   * Get anime details by AniList ID
   */
  static async getAnimeDetails(anilistId: number): Promise<AniListAnime> {
    try {
      const graphqlQuery = `
        query ($id: Int) {
          Media(id: $id, type: ANIME) {
            id
            title {
              romaji
              english
              native
            }
            description
            coverImage {
              large
              medium
            }
            bannerImage
            genres
            episodes
            status
            seasonYear
            averageScore
            format
          }
        }
      `;

      const response = await axios.post(ANILIST_API_URL, {
        query: graphqlQuery,
        variables: { id: anilistId },
      });

      return response.data.data.Media;
    } catch (error) {
      console.error('AniList get details error:', error);
      throw new Error('Failed to get anime details');
    }
  }

  /**
   * Get trending anime
   */
  static async getTrendingAnime(page: number = 1): Promise<AniListAnime[]> {
    try {
      const graphqlQuery = `
        query ($page: Int) {
          Page(page: $page, perPage: 20) {
            media(type: ANIME, sort: TRENDING_DESC) {
              id
              title {
                romaji
                english
                native
              }
              coverImage {
                large
                medium
              }
              genres
              episodes
              averageScore
              format
            }
          }
        }
      `;

      const response = await axios.post<AniListSearchResult>(ANILIST_API_URL, {
        query: graphqlQuery,
        variables: { page },
      });

      return response.data.data.Page.media;
    } catch (error) {
      console.error('AniList trending error:', error);
      throw new Error('Failed to get trending anime');
    }
  }

  /**
   * Get title (prefer English, fallback to Romaji)
   */
  static getTitle(anime: AniListAnime): string {
    return anime.title.english || anime.title.romaji;
  }
}