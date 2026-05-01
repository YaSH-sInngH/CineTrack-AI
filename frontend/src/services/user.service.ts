import { api } from './api';
import type { UserPreferences, ApiResponse } from '../types';

export const userService = {
  async getProfile() {
    const response = await api.get<ApiResponse<any>>('/user/profile');
    return response.data.data;
  },

  async getPreferences(): Promise<UserPreferences> {
    const response = await api.get<ApiResponse<UserPreferences>>('/user/preferences');
    return response.data.data!;
  },

  async updatePreferences(data: Partial<UserPreferences>): Promise<UserPreferences> {
    const response = await api.put<ApiResponse<UserPreferences>>('/user/preferences', data);
    return response.data.data!;
  },
};