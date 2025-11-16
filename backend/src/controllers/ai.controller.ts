import { Request, Response, NextFunction } from 'express';
import { aiService } from '../services/ai.service';

export class AIController {
  /**
   * Generate layout options from images
   * POST /api/ai/generate-layout
   */
  async generateLayout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { imageUrls, style } = req.body;

      // Validation
      if (!imageUrls || !Array.isArray(imageUrls)) {
        res.status(400).json({
          success: false,
          error: 'imageUrls must be an array',
        });
        return;
      }

      if (imageUrls.length < 3 || imageUrls.length > 6) {
        res.status(400).json({
          success: false,
          error: 'Layout generation requires 3-6 images',
        });
        return;
      }

      // Validate URLs
      for (const url of imageUrls) {
        if (typeof url !== 'string' || !url.startsWith('http')) {
          res.status(400).json({
            success: false,
            error: 'All imageUrls must be valid HTTP URLs',
          });
          return;
        }
      }

      // Generate layouts
      const layouts = await aiService.generateLayouts(imageUrls, style);

      res.json({
        success: true,
        layouts,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generate caption for an image
   * POST /api/ai/generate-caption
   */
  async generateCaption(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { imageUrl, tone } = req.body;

      // Validation
      if (!imageUrl || typeof imageUrl !== 'string') {
        res.status(400).json({
          success: false,
          error: 'imageUrl is required and must be a string',
        });
        return;
      }

      const validTones = ['cute', 'aesthetic', 'cinematic', 'vintage', 'poetic', 'casual'];
      if (!tone || !validTones.includes(tone)) {
        res.status(400).json({
          success: false,
          error: `tone must be one of: ${validTones.join(', ')}`,
        });
        return;
      }

      // Generate captions
      const captions = await aiService.generateCaption(imageUrl, tone);

      res.json({
        success: true,
        captions,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generate custom stickers
   * POST /api/ai/generate-sticker
   */
  async generateSticker(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { theme, count = 6 } = req.body;

      // Validation
      const validThemes = ['nature', 'emoji', 'doodle', 'vintage', 'kawaii', 'abstract'];
      if (!theme || !validThemes.includes(theme)) {
        res.status(400).json({
          success: false,
          error: `theme must be one of: ${validThemes.join(', ')}`,
        });
        return;
      }

      if (count && (typeof count !== 'number' || count < 1 || count > 8)) {
        res.status(400).json({
          success: false,
          error: 'count must be a number between 1 and 8',
        });
        return;
      }

      // Generate stickers
      const stickers = await aiService.generateStickers(theme, count);

      res.json({
        success: true,
        stickers: stickers.map((s, i) => ({
          id: `sticker-${Date.now()}-${i}`,
          url: s.url,
          thumbnailUrl: s.url,
          width: s.width,
          height: s.height,
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get smart suggestions for a page
   * POST /api/ai/suggest
   */
  async getSuggestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { projectId, pageId } = req.body;

      // Validation
      if (!projectId || !pageId) {
        res.status(400).json({
          success: false,
          error: 'projectId and pageId are required',
        });
        return;
      }

      // For now, return mock suggestions
      // In production, this would analyze the page and generate contextual suggestions
      const suggestions = [
        {
          id: 'suggestion-1',
          type: 'color',
          title: 'Try complementary colors',
          description: 'Add warm tones to balance the cool colors in your layout',
          action: { colors: ['#FF6B6B', '#FFD93D', '#6BCB77'] },
        },
        {
          id: 'suggestion-2',
          type: 'sticker',
          title: 'Add decorative elements',
          description: 'Enhance your page with nature-themed stickers',
          action: { theme: 'nature' },
        },
      ];

      res.json({
        success: true,
        suggestions,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const aiController = new AIController();

