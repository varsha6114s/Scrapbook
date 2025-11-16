import { Pool } from 'pg';
import { UserModel, UserResponse } from '../models/User.model.js';
import {
  generateTokenPair,
  verifyRefreshToken,
  TokenPair,
} from '../utils/jwt.util.js';

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: UserResponse;
  tokens: TokenPair;
}

export class AuthService {
  private userModel: UserModel;

  constructor(pool: Pool) {
    this.userModel = new UserModel(pool);
  }

  /**
   * Register a new user
   */
  async register(input: RegisterInput): Promise<AuthResponse> {
    // Validate email format
    if (!this.isValidEmail(input.email)) {
      throw new Error('Invalid email format');
    }

    // Validate password strength
    if (!this.isValidPassword(input.password)) {
      throw new Error(
        'Password must be at least 8 characters long and contain at least one letter and one number'
      );
    }

    // Check if email already exists
    const emailExists = await this.userModel.emailExists(input.email);
    if (emailExists) {
      throw new Error('Email already registered');
    }

    // Create user
    const user = await this.userModel.create({
      email: input.email.toLowerCase().trim(),
      password: input.password,
      name: input.name?.trim(),
    });

    // Generate tokens
    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
    });

    return { user, tokens };
  }

  /**
   * Login user
   */
  async login(input: LoginInput): Promise<AuthResponse> {
    // Find user by email
    const user = await this.userModel.findByEmail(
      input.email.toLowerCase().trim()
    );

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await this.userModel.comparePassword(
      input.password,
      user.password_hash
    );

    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate tokens
    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
    });

    // Return user without password hash
    const { password_hash, ...userResponse } = user;

    return { user: userResponse, tokens };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<TokenPair> {
    try {
      // Verify refresh token
      const payload = verifyRefreshToken(refreshToken);

      // Verify user still exists
      const user = await this.userModel.findById(payload.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Generate new token pair
      const tokens = generateTokenPair({
        userId: user.id,
        email: user.email,
      });

      return tokens;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Token refresh failed: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<UserResponse | null> {
    return this.userModel.findById(userId);
  }

  /**
   * Validate email format
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate password strength
   */
  private isValidPassword(password: string): boolean {
    // At least 8 characters, contains letter and number
    return (
      password.length >= 8 &&
      /[a-zA-Z]/.test(password) &&
      /[0-9]/.test(password)
    );
  }
}
