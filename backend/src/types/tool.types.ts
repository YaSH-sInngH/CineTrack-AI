export interface AddMediaInputTool {
    title: string;
    mediaType: 'movie' | 'tv' | 'anime';
    externalId: number;
    status: 'watching' | 'completed' | 'watchlist' | 'dropped' | 'on_hold';
}

export interface UpdateProgressToolInput {
  mediaId: string;
  currentSeason?: number;
  currentEpisode?: number;
  rating?: number;
}

export interface UpdateStatusToolInput {
  mediaId: string;
  status: 'watching' | 'completed' | 'watchlist' | 'dropped' | 'on_hold';
}

export interface SearchMediaToolInput {
  query: string;
  mediaType?: 'movie' | 'tv' | 'anime';
}

export interface GetUserMediaToolInput {
  status?: 'watching' | 'completed' | 'watchlist' | 'dropped' | 'on_hold';
  mediaType?: 'movie' | 'tv' | 'anime';
}
