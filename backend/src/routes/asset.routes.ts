import { Router } from 'express';
import AssetController from '../controllers/asset.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
import { uploadLimiter, apiLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * POST /api/assets/presigned-url
 * Generate presigned URL for direct S3 upload
 * Body: { filename: string, content_type: string, project_id?: string }
 */
router.post('/presigned-url', uploadLimiter, AssetController.generatePresignedUrl);

/**
 * POST /api/assets/confirm-upload
 * Confirm presigned upload completion
 * Body: { key: string, size: number, width?: number, height?: number }
 */
router.post('/confirm-upload', apiLimiter, AssetController.confirmUpload);

/**
 * POST /api/assets/upload
 * Upload single or multiple assets
 * Body: multipart/form-data with 'file' or 'files' field
 * Optional: project_id
 */
router.post(
  '/upload',
  uploadLimiter,
  upload.array('files', 10), // Support up to 10 files
  AssetController.uploadAssets
);

/**
 * GET /api/assets
 * List user assets with filtering and sorting
 * Query params: project_id, mime_type, sort_by, sort_order, page, page_size
 */
router.get('/', apiLimiter, AssetController.listAssets);

/**
 * GET /api/assets/:id
 * Get single asset by ID
 */
router.get('/:id', apiLimiter, AssetController.getAsset);

/**
 * DELETE /api/assets/:id
 * Delete asset by ID
 */
router.delete('/:id', apiLimiter, AssetController.deleteAsset);

/**
 * PUT /api/assets/:id/project
 * Associate asset with a project
 * Body: { project_id: string }
 */
router.put('/:id/project', apiLimiter, AssetController.associateWithProject);

export default router;

