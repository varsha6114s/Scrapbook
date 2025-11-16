import { Request, Response } from 'express';
import { Pool } from 'pg';
import { ShareService } from '../services/share.service.js';

export class ShareController {
  private shareService: ShareService;

  constructor(pool: Pool) {
    this.shareService = new ShareService(pool);
  }

  /**
   * Create a shareable link for a project
   * POST /api/share/create
   */
  createShare = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { projectId } = req.body;

      // Validate project ID
      if (!projectId) {
        res.status(400).json({ error: 'Project ID is required' });
        return;
      }

      if (!this.isValidUUID(projectId)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Create share
      const share = await this.shareService.createShare(
        projectId,
        req.user.userId
      );

      res.status(201).json({
        message: 'Share link created successfully',
        share: {
          token: share.token,
          url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/shared/${share.token}`,
          viewCount: share.view_count,
          createdAt: share.created_at,
        },
      });
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message.includes('not found') ||
          error.message.includes('access denied')
        ) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }
      }

      console.error('Create share error:', error);
      res.status(500).json({ error: 'Failed to create share link' });
    }
  };

  /**
   * Get share information for a project
   * GET /api/share/project/:projectId
   */
  getProjectShare = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { projectId } = req.params;

      // Validate project ID
      if (!this.isValidUUID(projectId)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Get share
      const share = await this.shareService.getShareByProjectId(
        projectId,
        req.user.userId
      );

      if (!share) {
        res.status(404).json({ error: 'No active share found for this project' });
        return;
      }

      res.status(200).json({
        share: {
          token: share.token,
          url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/shared/${share.token}`,
          viewCount: share.view_count,
          createdAt: share.created_at,
          revokedAt: share.revoked_at,
        },
      });
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message.includes('not found') ||
          error.message.includes('access denied')
        ) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }
      }

      console.error('Get project share error:', error);
      res.status(500).json({ error: 'Failed to get share information' });
    }
  };

  /**
   * Get shared project data (public endpoint)
   * GET /api/share/:token
   */
  getSharedProject = async (req: Request, res: Response): Promise<void> => {
    try {
      const { token } = req.params;

      // Validate token format
      if (!token || token.length !== 12) {
        res.status(400).json({ error: 'Invalid share token format' });
        return;
      }

      // Get shared project
      const sharedData = await this.shareService.getSharedProject(token);

      if (!sharedData) {
        res.status(404).json({ error: 'Share not found' });
        return;
      }

      // Increment view count
      await this.shareService.incrementViewCount(token);

      res.status(200).json({
        project: sharedData.project,
        share: {
          viewCount: sharedData.share.view_count + 1, // Include the increment
          createdAt: sharedData.share.created_at,
        },
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('revoked')) {
          res.status(410).json({ error: error.message });
          return;
        }
      }

      console.error('Get shared project error:', error);
      res.status(500).json({ error: 'Failed to get shared project' });
    }
  };

  /**
   * Revoke a share link
   * DELETE /api/share/:token
   */
  revokeShare = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { token } = req.params;

      // Validate token format
      if (!token || token.length !== 12) {
        res.status(400).json({ error: 'Invalid share token format' });
        return;
      }

      // Revoke share
      await this.shareService.revokeShare(token, req.user.userId);

      res.status(200).json({
        message: 'Share link revoked successfully',
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          res.status(404).json({ error: 'Share not found' });
          return;
        }

        if (error.message.includes('Access denied')) {
          res.status(403).json({ error: 'Access denied' });
          return;
        }
      }

      console.error('Revoke share error:', error);
      res.status(500).json({ error: 'Failed to revoke share link' });
    }
  };

  /**
   * Validate UUID format
   */
  private isValidUUID(uuid: string): boolean {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  }
}
