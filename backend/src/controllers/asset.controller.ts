import { Request, Response, NextFunction } from 'express';
import AssetService from '../services/asset.service.js';
import { validateUploadedFile } from '../middleware/upload.middleware.js';

class AssetController {
  /**
   * Upload single or multiple assets
   * POST /api/assets/upload
   */
  async uploadAssets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const files = req.files as Express.Multer.File[];
      const file = req.file as Express.Multer.File;
      const projectId = req.body.project_id;

      if (!files && !file) {
        res.status(400).json({ error: 'No files uploaded' });
        return;
      }

      // Handle single file upload
      if (file) {
        // Validate file
        validateUploadedFile(file);

        const result = await AssetService.uploadAsset({
          userId,
          file,
          projectId,
        });

        res.status(201).json({
          success: true,
          asset: result.asset,
          thumbnailGenerated: result.thumbnailGenerated,
        });
        return;
      }

      // Handle multiple file upload
      if (files && files.length > 0) {
        // Validate all files
        for (const f of files) {
          validateUploadedFile(f);
        }

        const results = await AssetService.uploadMultipleAssets(
          files,
          userId,
          projectId
        );

        const successCount = results.length;
        const failedCount = files.length - successCount;

        res.status(201).json({
          success: true,
          uploaded: successCount,
          failed: failedCount,
          assets: results.map((r) => r.asset),
        });
        return;
      }

      res.status(400).json({ error: 'No valid files to upload' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get asset by ID
   * GET /api/assets/:id
   */
  async getAsset(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { id } = req.params;

      const asset = await AssetService.getAssetById(id, userId);

      if (!asset) {
        res.status(404).json({ error: 'Asset not found' });
        return;
      }

      res.json({ asset });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List assets with filters
   * GET /api/assets
   */
  async listAssets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const {
        project_id,
        mime_type,
        sort_by = 'created_at',
        sort_order = 'DESC',
        page = '1',
        page_size = '50',
      } = req.query;

      const pageNum = parseInt(page as string, 10);
      const pageSize = parseInt(page_size as string, 10);
      const offset = (pageNum - 1) * pageSize;

      const result = await AssetService.listAssets({
        user_id: userId,
        project_id: project_id as string,
        mime_type: mime_type as string,
        sort_by: sort_by as 'created_at' | 'filename' | 'size_bytes',
        sort_order: sort_order as 'ASC' | 'DESC',
        limit: pageSize,
        offset,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete asset
   * DELETE /api/assets/:id
   */
  async deleteAsset(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { id } = req.params;

      const deleted = await AssetService.deleteAsset(id, userId);

      if (!deleted) {
        res.status(404).json({ error: 'Asset not found or could not be deleted' });
        return;
      }

      res.json({
        success: true,
        message: 'Asset deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Associate asset with project
   * PUT /api/assets/:id/project
   */
  async associateWithProject(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { id } = req.params;
      const { project_id } = req.body;

      if (!project_id) {
        res.status(400).json({ error: 'project_id is required' });
        return;
      }

      const asset = await AssetService.associateWithProject(id, project_id, userId);

      if (!asset) {
        res.status(404).json({ error: 'Asset not found' });
        return;
      }

      res.json({
        success: true,
        asset,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get assets by project
   * GET /api/projects/:projectId/assets
   */
  async getProjectAssets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { projectId } = req.params;

      const assets = await AssetService.getAssetsByProject(projectId, userId);

      res.json({
        assets,
        count: assets.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generate presigned URL for direct S3 upload
   * POST /api/assets/presigned-url
   */
  async generatePresignedUrl(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { filename, content_type, project_id } = req.body;

      if (!filename || !content_type) {
        res.status(400).json({ error: 'filename and content_type are required' });
        return;
      }

      const result = await AssetService.generatePresignedUploadUrl(
        userId,
        filename,
        content_type,
        project_id
      );

      res.json({
        success: true,
        uploadUrl: result.uploadUrl,
        key: result.key,
        expiresIn: result.expiresIn,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Confirm presigned upload completion
   * POST /api/assets/confirm-upload
   */
  async confirmUpload(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { key, size, width, height } = req.body;

      if (!key || !size) {
        res.status(400).json({ error: 'key and size are required' });
        return;
      }

      const asset = await AssetService.confirmPresignedUpload(
        userId,
        key,
        size,
        width,
        height
      );

      if (!asset) {
        res.status(404).json({ error: 'Asset not found' });
        return;
      }

      res.json({
        success: true,
        asset,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AssetController();

