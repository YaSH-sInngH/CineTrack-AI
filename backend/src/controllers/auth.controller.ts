import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { RegisterInput, LoginInput } from '../types/auth.types';

export class AuthController {
  /**
   * POST /auth/register
   */
  static async register(req: Request, res: Response) {
    try {
      const input: RegisterInput = req.body;

      // Validate input
      if (!input.name || !input.email || !input.password) {
        return res.status(400).json({
          success: false,
          error: 'Name, email, and password are required',
        });
      }

      // Register user
      const result = await AuthService.register(input);

      res.status(201).json({
        success: true,
        data: result,
        message: 'User registered successfully',
      });
    } catch (error: any) {
      console.error('Register error:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Registration failed',
      });
    }
  }

  /**
   * POST /auth/login
   */
  static async login(req: Request, res: Response) {
    try {
      const input: LoginInput = req.body;

      // Validate input
      if (!input.email || !input.password) {
        return res.status(400).json({
          success: false,
          error: 'Email and password are required',
        });
      }

      // Login user
      const result = await AuthService.login(input);

      res.status(200).json({
        success: true,
        data: result,
        message: 'Login successful',
      });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(401).json({
        success: false,
        error: error.message || 'Login failed',
      });
    }
  }

  /**
   * GET /auth/me (protected route example)
   */
  static async getCurrentUser(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;

      const user = await AuthService.getUserById(userId);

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
        },
      });
    } catch (error: any) {
      console.error('Get current user error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get user',
      });
    }
  }
}