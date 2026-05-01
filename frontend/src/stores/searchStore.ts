import { create } from 'zustand';
import { mediaService } from '../services/media.service';
import { toast } from '../utils/toast';

interface SearchResult {
  movies: any[];
  tvShows: any[];
  anime: any[];
}

interface SearchState {
  query: string;
  results: SearchResult;
  isSearching: boolean;
  isOpen: boolean;

  // Actions
  setQuery: (query: string) => void;
  search: (query: string) => Promise<void>;
  openSearch: () => void;
  closeSearch: () => void;
  clearResults: () => void;
  addToList: (type: 'movie' | 'tv' | 'anime', id: number, status: string) => Promise<void>;
}

export const useSearchStore = create<SearchState>((set, get) => ({
  query: '',
  results: { movies: [], tvShows: [], anime: [] },
  isSearching: false,
  isOpen: false,

  setQuery: (query) => set({ query }),

  search: async (query) => {
    if (!query.trim()) {
      set({ results: { movies: [], tvShows: [], anime: [] } });
      return;
    }

    set({ isSearching: true });
    try {
      const results = await mediaService.searchMedia(query);
      set({ results, isSearching: false });
    } catch (error) {
      console.error('Search failed:', error);
      set({ isSearching: false });
      toast.error('Search failed. Please try again.');
    }
  },

  openSearch: () => set({ isOpen: true }),
  closeSearch: () => set({ isOpen: false, query: '', results: { movies: [], tvShows: [], anime: [] } }),
  clearResults: () => set({ results: { movies: [], tvShows: [], anime: [] }, query: '' }),

  addToList: async (type, id, status) => {
    try {
      const toastId = toast.loading('Adding to your list...');
      
      if (type === 'movie') {
        await fetch(`${import.meta.env.VITE_API_URL}/media/add/movie`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ tmdbId: id, status }),
        });
      } else if (type === 'tv') {
        await fetch(`${import.meta.env.VITE_API_URL}/media/add/tv`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ tmdbId: id, status }),
        });
      } else if (type === 'anime') {
        await fetch(`${import.meta.env.VITE_API_URL}/media/add/anime`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ anilistId: id, status }),
        });
      }

      toast.success('Added to your list! 🎬');
    } catch (error) {
      toast.error('Failed to add. Please try again.');
      throw error;
    }
  },
}));