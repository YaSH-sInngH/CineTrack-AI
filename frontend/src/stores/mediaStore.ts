import { create } from 'zustand';
import type { UserMedia } from '../types';
import { mediaService } from '../services/media.service';
import { toast } from '../utils/toast';

interface MediaState {
  watching: UserMedia[];
  completed: UserMedia[];
  watchlist: UserMedia[];
  favorites: UserMedia[];
  dropped: UserMedia[];
  stats: any;
  isLoading: boolean;
  
  // Actions
  loadWatching: (mediaType?: string) => Promise<void>;
  loadCompleted: (mediaType?: string) => Promise<void>;
  loadWatchlist: (mediaType?: string) => Promise<void>;
  loadFavorites: (mediaType?: string) => Promise<void>;
  loadDropped: (mediaType?: string) => Promise<void>;
  loadStats: () => Promise<void>;
  updateStatus: (mediaId: string, status: string, data?: any) => Promise<void>;
  removeMedia: (mediaId: string, listType: string) => Promise<void>;
}

export const useMediaStore = create<MediaState>((set, get) => ({
  watching: [],
  completed: [],
  watchlist: [],
  favorites: [],
  dropped: [],
  stats: null,
  isLoading: false,

  loadWatching: async (mediaType?: string) => {
    set({ isLoading: true });
    try {
      const watching = await mediaService.getWatching(mediaType);
      set({ watching, isLoading: false });
    } catch (error) {
      console.error('Failed to load watching list:', error);
      set({ isLoading: false });
      toast.error('Failed to load watching list');
    }
  },

  loadCompleted: async (mediaType?: string) => {
    set({ isLoading: true });
    try {
      const completed = await mediaService.getCompleted(mediaType);
      set({ completed, isLoading: false });
    } catch (error) {
      console.error('Failed to load completed list:', error);
      set({ isLoading: false });
      toast.error('Failed to load completed list');
    }
  },

  loadWatchlist: async (mediaType?: string) => {
    set({ isLoading: true });
    try {
      const watchlist = await mediaService.getWatchlist(mediaType);
      set({ watchlist, isLoading: false });
    } catch (error) {
      console.error('Failed to load watchlist:', error);
      set({ isLoading: false });
      toast.error('Failed to load watchlist');
    }
  },

  loadFavorites: async (mediaType?: string) => {
    set({ isLoading: true });
    try {
      const favorites = await mediaService.getFavorites(mediaType);
      set({ favorites, isLoading: false });
    } catch (error) {
      console.error('Failed to load favorites:', error);
      set({ isLoading: false });
      toast.error('Failed to load favorites');
    }
  },

  loadDropped: async (mediaType?: string) => {
    set({ isLoading: true });
    try {
      const dropped = await mediaService.getDropped(mediaType);
      set({ dropped, isLoading: false });
    } catch (error) {
      console.error('Failed to load dropped list:', error);
      set({ isLoading: false });
      toast.error('Failed to load dropped list');
    }
  },

  loadStats: async () => {
    try {
      const stats = await mediaService.getStats();
      set({ stats });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  },

  updateStatus: async (mediaId: string, status: string, data?: any) => {
    try {
      await mediaService.updateStatus(mediaId, status, data);
      toast.success('Status updated successfully');
      
      // Reload affected lists
      const { loadWatching, loadCompleted, loadWatchlist, loadFavorites, loadDropped } = get();
      if (status === 'watching') loadWatching();
      if (status === 'completed') loadCompleted();
      if (status === 'watchlist') loadWatchlist();
      if (status === 'favorite') loadFavorites();
      if (status === 'dropped') loadDropped();
    } catch (error) {
      toast.error('Failed to update status');
      throw error;
    }
  },

  removeMedia: async (mediaId: string, listType: string) => {
    try {
      await mediaService.removeMedia(mediaId);
      
      // Remove from local state
      set((state) => ({
        [listType]: state[listType as keyof MediaState].filter(
          (item: any) => item.media.id !== mediaId
        ),
      }));
      
      toast.success('Removed from list');
    } catch (error) {
      toast.error('Failed to remove media');
      throw error;
    }
  },
}));