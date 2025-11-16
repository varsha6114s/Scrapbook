import { Request, Response } from 'express';
import { Pool } from 'pg';
import { ExportService } from '../services/export.service.js';

export class ExportController {
  private exportService: ExportService;

  constructor(pool: Pool) {
    this.exportService = new ExportService(pool);
  }

  /**
   * Export project as PDF
   * POST /api/export/pdf
   */
  exportPDF = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { projectId, quality } = req.body;

      // Validate required fields
      if (!projectId) {
        res.status(400).json({ error: 'Project ID is required' });
        return;
      }

      // Validate UUID format
      if (!this.isValidUUID(projectId)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Validate quality if provided
      if (quality && quality !== 'standard' && quality !== 'high') {
        res.status(400).json({ error: 'Quality must be "standard" or "high"' });
        return;
      }

      console.log(`Starting PDF export for project ${projectId}`);

      // Export PDF
      const pdfBuffer = await this.exportService.exportPDF({
        projectId,
        userId: req.user.userId,
        quality: quality || 'standard',
      });

      // Set response headers
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="scrapbook-${projectId}.pdf"`
      );
      res.setHeader('Content-Length', pdfBuffer.length);

      // Send PDF
      res.send(pdfBuffer);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }

        if (error.message.includes('Invalid project data') || error.message.includes('no pages')) {
          res.status(400).json({ error: error.message });
          return;
        }

        if (error.message.includes('Cannot export more than')) {
          res.status(400).json({ error: error.message });
          return;
        }
      }

      console.error('PDF export error:', error);
      res.status(500).json({ 
        error: 'Failed to export PDF',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  /**
   * Export project as ZIP
   * POST /api/export/zip
   */
  exportZIP = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { projectId } = req.body;

      // Validate required fields
      if (!projectId) {
        res.status(400).json({ error: 'Project ID is required' });
        return;
      }

      // Validate UUID format
      if (!this.isValidUUID(projectId)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      console.log(`Starting ZIP export for project ${projectId}`);

      // Export ZIP (returns a stream)
      const zipStream = await this.exportService.exportZIP({
        projectId,
        userId: req.user.userId,
      });

      // Set response headers
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="scrapbook-${projectId}.zip"`
      );

      // Pipe stream to response
      zipStream.pipe(res);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }

        if (error.message.includes('Invalid project data')) {
          res.status(400).json({ error: error.message });
          return;
        }
      }

      console.error('ZIP export error:', error);
      res.status(500).json({ 
        error: 'Failed to export ZIP',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  /**
   * Export project as MP4
   * POST /api/export/mp4
   */
  exportMP4 = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { projectId, quality, fps, includeAudio } = req.body;

      // Validate required fields
      if (!projectId) {
        res.status(400).json({ error: 'Project ID is required' });
        return;
      }

      // Validate UUID format
      if (!this.isValidUUID(projectId)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Validate quality if provided
      if (quality && quality !== '720p' && quality !== '1080p') {
        res.status(400).json({ error: 'Quality must be "720p" or "1080p"' });
        return;
      }

      // Validate fps if provided
      if (fps && (fps < 24 || fps > 60)) {
        res.status(400).json({ error: 'FPS must be between 24 and 60' });
        return;
      }

      console.log(`Starting MP4 export for project ${projectId}`);

      // Export MP4
      const mp4Buffer = await this.exportService.exportMP4({
        projectId,
        userId: req.user.userId,
        quality: quality || '1080p',
        fps: fps || 30,
        includeAudio: includeAudio || false,
      });

      // Set response headers
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="scrapbook-${projectId}.mp4"`
      );
      res.setHeader('Content-Length', mp4Buffer.length);

      // Send MP4
      res.send(mp4Buffer);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }

        if (error.message.includes('not yet implemented')) {
          res.status(501).json({ 
            error: 'MP4 export not yet implemented',
            message: 'This feature requires additional infrastructure setup'
          });
          return;
        }

        if (error.message.includes('Invalid project data')) {
          res.status(400).json({ error: error.message });
          return;
        }
      }

      console.error('MP4 export error:', error);
      res.status(500).json({ 
        error: 'Failed to export MP4',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  /**
   * Export single page as PNG
   * POST /api/export/png
   */
  exportPNG = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { projectId, pageIndex, resolution } = req.body;

      // Validate required fields
      if (!projectId) {
        res.status(400).json({ error: 'Project ID is required' });
        return;
      }

      if (pageIndex === undefined || pageIndex === null) {
        res.status(400).json({ error: 'Page index is required' });
        return;
      }

      // Validate UUID format
      if (!this.isValidUUID(projectId)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Validate page index
      if (pageIndex < 0) {
        res.status(400).json({ error: 'Page index must be non-negative' });
        return;
      }

      // Validate resolution if provided
      if (resolution && (resolution < 1 || resolution > 4)) {
        res.status(400).json({ error: 'Resolution multiplier must be between 1 and 4' });
        return;
      }

      console.log(`Starting PNG export for project ${projectId}, page ${pageIndex}`);

      // Export PNG
      const pngBuffer = await this.exportService.exportPNG({
        projectId,
        userId: req.user.userId,
        pageIndex,
        resolution: resolution || 2,
      });

      // Set response headers
      res.setHeader('Content-Type', 'image/png');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="scrapbook-${projectId}-page-${pageIndex}.png"`
      );
      res.setHeader('Content-Length', pngBuffer.length);

      // Send PNG
      res.send(pngBuffer);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }

        if (error.message.includes('client-side')) {
          res.status(501).json({ 
            error: 'PNG export should be performed client-side',
            message: 'Use canvas.toDataURL() or Konva stage.toDataURL() for better quality'
          });
          return;
        }

        if (error.message.includes('Invalid page index') || error.message.includes('Invalid project data')) {
          res.status(400).json({ error: error.message });
          return;
        }
      }

      console.error('PNG export error:', error);
      res.status(500).json({ 
        error: 'Failed to export PNG',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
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
