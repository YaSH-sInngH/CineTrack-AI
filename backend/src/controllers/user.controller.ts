import { Request, Response } from 'express';
import { UserRepository } from '../repositories/user.repo';

export class UserController {
  /**
   * GET /user/profile
   */
  static async getProfile(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;

      const user = await UserRepository.findByIdWithPreferences(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
        });
      }

      res.status(200).json({
        success: true,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
          preferences: user.preferences,
        },
      });
    } catch (error: any) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get profile',
      });
    }
  }

  /**
   * PUT /user/preferences
   */
  static async updatePreferences(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const {
        preferredGenres,
        dislikedGenres,
        prefersAnime,
        prefersMovies,
        prefersSeries,
      } = req.body;

      const preferences = await UserRepository.upsertPreferences(userId, {
        preferredGenres,
        dislikedGenres,
        prefersAnime,
        prefersMovies,
        prefersSeries,
      });

      res.status(200).json({
        success: true,
        data: preferences,
        message: 'Preferences updated successfully',
      });
    } catch (error: any) {
      console.error('Update preferences error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update preferences',
      });
    }
  }

  /**
   * GET /user/preferences
   */
  static async getPreferences(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;

      const preferences = await UserRepository.getPreferences(userId);

      res.status(200).json({
        success: true,
        data: preferences,
      });
    } catch (error: any) {
      console.error('Get preferences error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get preferences',
      });
    }
  }
}