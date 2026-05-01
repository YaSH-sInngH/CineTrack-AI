import { api } from './api';
import type { UserMedia, ApiResponse } from '../types';

export const mediaService = {
  // Get user's media by status
  async getMyList(status?: string, mediaType?: string): Promise<UserMedia[]> {
    const response = await api.get<ApiResponse<UserMedia[]>>('/media/my-list', {
      params: { status, mediaType },
    });
    return response.data.data!;
  },

  async getWatching(mediaType?: string): Promise<UserMedia[]> {
    const response = await api.get<ApiResponse<UserMedia[]>>('/media/watching', {
      params: { mediaType },
    });
    return response.data.data!;
  },

  async getCompleted(mediaType?: string): Promise<UserMedia[]> {
    const response = await api.get<ApiResponse<UserMedia[]>>('/media/completed', {
      params: { mediaType },
    });
    return response.data.data!;
  },

  async getWatchlist(mediaType?: string): Promise<UserMedia[]> {
    const response = await api.get<ApiResponse<UserMedia[]>>('/media/watchlist', {
      params: { mediaType },
    });
    return response.data.data!;
  },

  async getFavorites(mediaType?: string): Promise<UserMedia[]> {
    const response = await api.get<ApiResponse<UserMedia[]>>('/media/favorites', {
      params: { mediaType },
    });
    return response.data.data!;
  },

  async getDropped(mediaType?: string): Promise<UserMedia[]> {
    const response = await api.get<ApiResponse<UserMedia[]>>('/media/dropped', {
      params: { mediaType },
    });
    return response.data.data!;
  },

  // Get stats
  async getStats() {
    const response = await api.get<ApiResponse<any>>('/media/stats');
    return response.data.data;
  },

  // Update media status
  async updateStatus(mediaId: string, status: string, data?: any) {
    const response = await api.put<ApiResponse<UserMedia>>(`/media/${mediaId}/status`, {
      status,
      ...data,
    });
    return response.data.data!;
  },

  // Update progress
  async updateProgress(mediaId: string, data: any) {
    const response = await api.put<ApiResponse<UserMedia>>(`/media/${mediaId}/progress`, data);
    return response.data.data!;
  },

  // Remove media
  async removeMedia(mediaId: string) {
    await api.delete(`/media/${mediaId}`);
  },

  // Search media
  async searchMedia(query: string) {
    const response = await api.get<ApiResponse<any>>('/media/search', {
      params: { query },
    });
    return response.data.data;
  },
};