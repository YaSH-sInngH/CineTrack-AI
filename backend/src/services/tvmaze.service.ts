import axios from 'axios';
import { TVMazeEpisode, TVMazeSearchItem, TVMazeShow } from '../types/tvmaze.types';

const TVMAZE_BASE_URL = process.env.TVMAZE_BASE_URL || 'https://api.tvmaze.com';

const tvmazeClient = axios.create({
  baseURL: TVMAZE_BASE_URL,
  timeout: 7000,
});

export class TVMazeService {
  static async searchShows(query: string): Promise<TVMazeSearchItem[]> {
    try {
      const response = await tvmazeClient.get('/search/shows', {
        params: { q: query },
      });
      return response.data || [];
    } catch (error) {
      console.warn('TVMaze search error:', (error as any)?.message || error);
      return [];
    }
  }

  static async getShowEpisodes(showId: number): Promise<TVMazeEpisode[]> {
    try {
      const response = await tvmazeClient.get(`/shows/${showId}/episodes`);
      return response.data || [];
    } catch (error) {
      console.warn('TVMaze episodes error:', (error as any)?.message || error);
      return [];
    }
  }

  static async getBestShowWithEpisodes(
    title: string
  ): Promise<{ show: TVMazeShow; episodes: TVMazeEpisode[] } | null> {
    const results = await this.searchShows(title);
    if (!results.length) return null;

    const normalizedTarget = this.normalize(title);
    const sorted = [...results].sort((a, b) => {
      const aName = this.normalize(a.show?.name || '');
      const bName = this.normalize(b.show?.name || '');
      const aExact = aName === normalizedTarget ? 1 : 0;
      const bExact = bName === normalizedTarget ? 1 : 0;
      if (aExact !== bExact) return bExact - aExact;
      if (aName.includes(normalizedTarget) !== bName.includes(normalizedTarget)) {
        return aName.includes(normalizedTarget) ? -1 : 1;
      }
      return (b.score || 0) - (a.score || 0);
    });

    const candidate = sorted[0]?.show;
    if (!candidate?.id) return null;

    const episodes = await this.getShowEpisodes(candidate.id);
    return { show: candidate, episodes };
  }

  private static normalize(input: string): string {
    return input.toLowerCase().replace(/[^a-z0-9]/g, '');
  }
}
