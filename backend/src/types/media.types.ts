import { MediaType, WatchStatus } from '@prisma/client';

export interface CreateMediaInput {
  title: string;
  mediaType: MediaType;
  tmdbId?: number;
  anilistId?: number;
  totalSeasons?: number;
  totalEpisodes?: number;
  releaseYear?: number;
  posterUrl?: string;
  genres?: string[];
}

export interface AddMediaToUserInput {
  mediaId: string;
  status: WatchStatus;
  currentSeason?: number;
  currentEpisode?: number;
  rating?: number;
}

export interface UpdateUserMediaInput {
  status?: WatchStatus;
  currentSeason?: number;
  currentEpisode?: number;
  rating?: number;
}

export interface MediaWithUserStatus {
  id: string;
  title: string;
  mediaType: MediaType;
  tmdbId: number | null;
  anilistId: number | null;
  totalSeasons: number | null;
  totalEpisodes: number | null;
  releaseYear: number | null;
  posterUrl: string | null;
  genres: string[];
  userStatus?: {
    status: WatchStatus;
    currentSeason: number | null;
    currentEpisode: number | null;
    rating: number | null;
    startedAt: Date | null;
    completedAt: Date | null;
  };
}