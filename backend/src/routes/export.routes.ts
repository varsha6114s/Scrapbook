import { Router } from 'express';
import { Pool } from 'pg';
import { ExportController } from '../controllers/export.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

export const createExportRoutes = (pool: Pool): Router => {
  const router = Router();
  const exportController = new ExportController(pool);

  // All export routes require authentication
  router.use(authenticateToken);

  /**
   * Export project as PDF
   * POST /api/export/pdf
   * Body: { projectId: string, quality?: 'standard' | 'high' }
   */
  router.post('/pdf', exportController.exportPDF);

  /**
   * Export project as ZIP
   * POST /api/export/zip
   * Body: { projectId: string }
   */
  router.post('/zip', exportController.exportZIP);

  /**
   * Export project as MP4
   * POST /api/export/mp4
   * Body: { projectId: string, quality?: '720p' | '1080p', fps?: number, includeAudio?: boolean }
   */
  router.post('/mp4', exportController.exportMP4);

  /**
   * Export single page as PNG
   * POST /api/export/png
   * Body: { projectId: string, pageIndex: number, resolution?: number }
   */
  router.post('/png', exportController.exportPNG);

  return router;
};
