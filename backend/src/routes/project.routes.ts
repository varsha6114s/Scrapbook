import { Router } from 'express';
import { Pool } from 'pg';
import { ProjectController } from '../controllers/project.controller.js';
import AssetController from '../controllers/asset.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';

export function createProjectRoutes(pool: Pool): Router {
  const router = Router();
  const projectController = new ProjectController(pool);

  // All project routes require authentication
  router.use(authenticateToken);

  // Project CRUD operations
  router.get('/', asyncHandler(projectController.listProjects));
  router.get('/:id', asyncHandler(projectController.getProject));
  router.post('/', asyncHandler(projectController.createProject));
  router.put('/:id', asyncHandler(projectController.updateProject));
  router.delete('/:id', asyncHandler(projectController.deleteProject));

  // Project operations
  router.post('/:id/duplicate', asyncHandler(projectController.duplicateProject));

  // Version history
  router.get('/:id/versions', asyncHandler(projectController.getVersions));
  router.post('/:id/versions/:versionId/restore', asyncHandler(projectController.restoreVersion));

  // Project assets
  router.get('/:projectId/assets', asyncHandler(AssetController.getProjectAssets));

  return router;
}
