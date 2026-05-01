export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Media {
  id: string;
  title: string;
  mediaType: 'movie' | 'tv' | 'anime';
  posterUrl: string | null;
  releaseYear: number | null;
  totalSeasons?: number | null;
  totalEpisodes?: number | null;
  genres: string[];
}

export interface UserMedia {
  id: string;
  status: 'watching' | 'completed' | 'watchlist' | 'dropped' | 'on_hold' | 'favorite';
  currentSeason: number | null;
  currentEpisode: number | null;
  watchedEpisodes?: number | null;
  rating: number | null;
  startedAt: string | null;
  completedAt: string | null;
  media: Media;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface UserPreferences {
  preferredGenres: string[];
  dislikedGenres: string[];
  prefersAnime: boolean;
  prefersMovies: boolean;
  prefersSeries: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
