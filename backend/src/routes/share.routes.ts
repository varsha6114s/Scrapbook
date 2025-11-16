import { Router } from 'express';
import { Pool } from 'pg';
import { ShareController } from '../controllers/share.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';

export function createShareRoutes(pool: Pool): Router {
  const router = Router();
  const shareController = new ShareController(pool);

  // Public endpoint - no authentication required
  router.get('/:token', asyncHandler(shareController.getSharedProject));

  // Protected endpoints - require authentication
  router.post('/create', authenticateToken, asyncHandler(shareController.createShare));
  router.get('/project/:projectId', authenticateToken, asyncHandler(shareController.getProjectShare));
  router.delete('/:token', authenticateToken, asyncHandler(shareController.revokeShare));

  return router;
}
