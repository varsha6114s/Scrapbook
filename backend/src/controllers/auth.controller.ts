import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';
import { Pool } from 'pg';

export class AuthController {
  private authService: AuthService;

  constructor(pool: Pool) {
    this.authService = new AuthService(pool);
  }

  /**
   * Register a new user
   * POST /api/auth/register
   */
  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password, name } = req.body;

      // Validate required fields
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      // Register user
      const result = await this.authService.register({
        email,
        password,
        name,
      });

      res.status(201).json({
        message: 'User registered successfully',
        user: result.user,
        tokens: result.tokens,
      });
    } catch (error) {
      if (error instanceof Error) {
        // Handle specific errors
        if (
          error.message.includes('Email already registered') ||
          error.message.includes('Invalid email') ||
          error.message.includes('Password must')
        ) {
          res.status(400).json({ error: error.message });
          return;
        }
      }

      console.error('Registration error:', error);
      res.status(500).json({ error: 'Registration failed' });
    }
  };

  /**
   * Login user
   * POST /api/auth/login
   */
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      // Validate required fields
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      // Login user
      const result = await this.authService.login({ email, password });

      res.status(200).json({
        message: 'Login successful',
        user: result.user,
        tokens: result.tokens,
      });
    } catch (error) {
      if (error instanceof Error) {
        // Handle invalid credentials
        if (error.message.includes('Invalid email or password')) {
          res.status(401).json({ error: 'Invalid email or password' });
          return;
        }
      }

      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  };

  /**
   * Refresh access token
   * POST /api/auth/refresh
   */
  refresh = async (req: Request, res: Response): Promise<void> => {
    try {
      const { refreshToken } = req.body;

      // Validate refresh token
      if (!refreshToken) {
        res.status(400).json({ error: 'Refresh token is required' });
        return;
      }

      // Refresh tokens
      const tokens = await this.authService.refreshToken(refreshToken);

      res.status(200).json({
        message: 'Token refreshed successfully',
        tokens,
      });
    } catch (error) {
      if (error instanceof Error) {
        // Handle token errors
        if (
          error.message.includes('expired') ||
          error.message.includes('Invalid')
        ) {
          res.status(401).json({ error: 'Invalid or expired refresh token' });
          return;
        }
      }

      console.error('Token refresh error:', error);
      res.status(500).json({ error: 'Token refresh failed' });
    }
  };

  /**
   * Get current user
   * GET /api/auth/me
   */
  me = async (req: Request, res: Response): Promise<void> => {
    try {
      // User is attached by auth middleware
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      // Get user details
      const user = await this.authService.getUserById(req.user.userId);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(200).json({ user });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Failed to get user' });
    }
  };

  /**
   * Logout user (client-side token removal)
   * POST /api/auth/logout
   */
  logout = async (_req: Request, res: Response): Promise<void> => {
    // With JWT, logout is handled client-side by removing tokens
    // This endpoint is here for consistency and future token blacklisting
    res.status(200).json({ message: 'Logout successful' });
  };
}
