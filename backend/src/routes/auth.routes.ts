import { Router } from 'express';
import { Pool } from 'pg';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';

export function createAuthRoutes(pool: Pool): Router {
  const router = Router();
  const authController = new AuthController(pool);

  // Public routes with rate limiting
  router.post('/register', authLimiter, asyncHandler(authController.register));
  router.post('/login', authLimiter, asyncHandler(authController.login));
  router.post('/refresh', asyncHandler(authController.refresh));

  // Protected routes
  router.get('/me', authenticateToken, asyncHandler(authController.me));
  router.post('/logout', authenticateToken, asyncHandler(authController.logout));

  return router;
}
