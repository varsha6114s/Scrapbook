import OpenAI from 'openai';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { cacheService } from './cache.service.js';
import crypto from 'crypto';

// Layout templates and generation logic
interface LayoutTemplate {
  name: string;
  style: 'polaroid' | 'collage' | 'filmStrip' | 'journaling' | 'grid';
  description: string;
  minImages: number;
  maxImages: number;
  generateLayout: (imageCount: number, imageAnalysis: ImageAnalysis[]) => LayoutElement[];
}

interface ImageAnalysis {
  url: string;
  aspectRatio: number;
  dominantColors: string[];
  subject?: string;
  mood?: string;
}

interface LayoutElement {
  imageUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

interface GeneratedLayout {
  id: string;
  style: string;
  elements: LayoutElement[];
  confidence: number;
}

class AIService {
  private openai: OpenAI;
  private templates: LayoutTemplate[];

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is not set');
    }

    this.openai = new OpenAI({
      apiKey: apiKey,
    });

    this.templates = this.initializeTemplates();
  }

  /**
   * Initialize layout templates
   */
  private initializeTemplates(): LayoutTemplate[] {
    return [
      {
        name: 'Polaroid Grid',
        style: 'polaroid',
        description: 'Classic polaroid-style photos with slight rotation',
        minImages: 3,
        maxImages: 6,
        generateLayout: this.generatePolaroidLayout.bind(this),
      },
      {
        name: 'Artistic Collage',
        style: 'collage',
        description: 'Overlapping images with varied sizes and angles',
        minImages: 3,
        maxImages: 6,
        generateLayout: this.generateCollageLayout.bind(this),
      },
      {
        name: 'Film Strip',
        style: 'filmStrip',
        description: 'Horizontal or vertical film strip arrangement',
        minImages: 3,
        maxImages: 5,
        generateLayout: this.generateFilmStripLayout.bind(this),
      },
      {
        name: 'Journaling Layout',
        style: 'journaling',
        description: 'Images with space for text and journaling',
        minImages: 2,
        maxImages: 4,
        generateLayout: this.generateJournalingLayout.bind(this),
      },
      {
        name: 'Grid Layout',
        style: 'grid',
        description: 'Clean grid arrangement with equal spacing',
        minImages: 4,
        maxImages: 6,
        generateLayout: this.generateGridLayout.bind(this),
      },
    ];
  }

  /**
   * Analyze images using GPT-4 Vision
   */
  async analyzeImages(imageUrls: string[]): Promise<ImageAnalysis[]> {
    const analyses: ImageAnalysis[] = [];

    for (const url of imageUrls) {
      try {
        const messages: ChatCompletionMessageParam[] = [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this image and provide: 1) The main subject or theme, 2) The overall mood or feeling, 3) Three dominant colors in hex format. Respond in JSON format: {"subject": "...", "mood": "...", "colors": ["#...", "#...", "#..."]}',
              },
              {
                type: 'image_url',
                image_url: { url },
              },
            ],
          },
        ];

        const response = await this.openai.chat.completions.create({
          model: 'gpt-4-vision-preview',
          messages,
          max_tokens: 300,
        });

        const content = response.choices[0]?.message?.content || '{}';
        const analysis = JSON.parse(content);

        // Calculate aspect ratio (default to 1:1 if not available)
        const aspectRatio = 1;

        analyses.push({
          url,
          aspectRatio,
          dominantColors: analysis.colors || ['#cccccc', '#999999', '#666666'],
          subject: analysis.subject,
          mood: analysis.mood,
        });
      } catch (error) {
        console.error(`Error analyzing image ${url}:`, error);
        // Fallback analysis
        analyses.push({
          url,
          aspectRatio: 1,
          dominantColors: ['#cccccc', '#999999', '#666666'],
        });
      }
    }

    return analyses;
  }

  /**
   * Generate cache key for layouts
   */
  private generateLayoutCacheKey(imageUrls: string[], preferredStyle?: string): string {
    const sortedUrls = [...imageUrls].sort().join('|');
    const hash = crypto.createHash('md5').update(sortedUrls).digest('hex');
    return `ai:layout:${hash}:${preferredStyle || 'any'}`;
  }

  /**
   * Generate cache key for captions
   */
  private generateCaptionCacheKey(imageUrl: string, tone: string): string {
    const hash = crypto.createHash('md5').update(imageUrl).digest('hex');
    return `ai:caption:${hash}:${tone}`;
  }

  /**
   * Generate cache key for stickers
   */
  private generateStickerCacheKey(theme: string, count: number): string {
    return `ai:sticker:${theme}:${count}`;
  }

  /**
   * Generate layout options based on images
   */
  async generateLayouts(
    imageUrls: string[],
    preferredStyle?: string
  ): Promise<GeneratedLayout[]> {
    if (imageUrls.length < 3 || imageUrls.length > 6) {
      throw new Error('Layout generation requires 3-6 images');
    }

    // Check cache first (24-hour TTL)
    const cacheKey = this.generateLayoutCacheKey(imageUrls, preferredStyle);
    const cachedLayouts = await cacheService.get<GeneratedLayout[]>(cacheKey);
    
    if (cachedLayouts) {
      console.log('✅ Returning cached layouts');
      return cachedLayouts;
    }

    // Analyze images
    const imageAnalysis = await this.analyzeImages(imageUrls);

    // Filter templates based on image count and preferred style
    let applicableTemplates = this.templates.filter(
      (t) => imageUrls.length >= t.minImages && imageUrls.length <= t.maxImages
    );

    if (preferredStyle) {
      const preferredTemplate = applicableTemplates.find((t) => t.style === preferredStyle);
      if (preferredTemplate) {
        applicableTemplates = [preferredTemplate];
      }
    }

    // Generate layouts from templates
    const layouts: GeneratedLayout[] = [];

    for (const template of applicableTemplates.slice(0, 5)) {
      const elements = template.generateLayout(imageUrls.length, imageAnalysis);
      
      layouts.push({
        id: `${template.style}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        style: template.style,
        elements,
        confidence: this.calculateConfidence(template, imageAnalysis),
      });
    }

    // Sort by confidence
    layouts.sort((a, b) => b.confidence - a.confidence);

    const finalLayouts = layouts.slice(0, 5);

    // Cache the result for 24 hours (86400 seconds)
    await cacheService.set(cacheKey, finalLayouts, 86400);
    console.log('💾 Cached layouts for 24 hours');

    return finalLayouts;
  }

  /**
   * Calculate confidence score for a layout
   */
  private calculateConfidence(template: LayoutTemplate, analysis: ImageAnalysis[]): number {
    let confidence = 0.7; // Base confidence

    // Adjust based on image count match
    const idealCount = (template.minImages + template.maxImages) / 2;
    const countDiff = Math.abs(analysis.length - idealCount);
    confidence += (1 - countDiff / template.maxImages) * 0.2;

    // Add some randomness for variety
    confidence += Math.random() * 0.1;

    return Math.min(confidence, 1);
  }

  /**
   * Polaroid layout generator
   */
  private generatePolaroidLayout(count: number, analysis: ImageAnalysis[]): LayoutElement[] {
    const elements: LayoutElement[] = [];
    const polaroidSize = 180;
    const padding = 40;

    // Calculate grid dimensions
    const cols = Math.ceil(Math.sqrt(count));

    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);

      const x = padding + col * (polaroidSize + padding) + (Math.random() - 0.5) * 20;
      const y = padding + row * (polaroidSize + padding) + (Math.random() - 0.5) * 20;
      const rotation = (Math.random() - 0.5) * 15; // -7.5 to 7.5 degrees

      elements.push({
        imageUrl: analysis[i].url,
        x,
        y,
        width: polaroidSize,
        height: polaroidSize,
        rotation,
        zIndex: i,
      });
    }

    return elements;
  }

  /**
   * Collage layout generator
   */
  private generateCollageLayout(count: number, analysis: ImageAnalysis[]): LayoutElement[] {
    const elements: LayoutElement[] = [];

    // Create overlapping arrangement
    const baseSize = 200;
    const positions = [
      { x: 100, y: 100, scale: 1.2 },
      { x: 300, y: 150, scale: 0.9 },
      { x: 500, y: 120, scale: 1.0 },
      { x: 150, y: 350, scale: 0.85 },
      { x: 400, y: 380, scale: 1.1 },
      { x: 600, y: 340, scale: 0.95 },
    ];

    for (let i = 0; i < count; i++) {
      const pos = positions[i] || { x: 200 + i * 100, y: 200, scale: 1 };
      const rotation = (Math.random() - 0.5) * 30;

      elements.push({
        imageUrl: analysis[i].url,
        x: pos.x,
        y: pos.y,
        width: baseSize * pos.scale,
        height: baseSize * pos.scale,
        rotation,
        zIndex: i,
      });
    }

    return elements;
  }

  /**
   * Film strip layout generator
   */
  private generateFilmStripLayout(count: number, analysis: ImageAnalysis[]): LayoutElement[] {
    const elements: LayoutElement[] = [];
    const canvasWidth = 800;
    const canvasHeight = 600;

    const isHorizontal = count <= 4;
    const imageSize = isHorizontal ? 150 : 120;
    const spacing = 10;

    if (isHorizontal) {
      const totalWidth = count * imageSize + (count - 1) * spacing;
      const startX = (canvasWidth - totalWidth) / 2;
      const y = (canvasHeight - imageSize) / 2;

      for (let i = 0; i < count; i++) {
        elements.push({
          imageUrl: analysis[i].url,
          x: startX + i * (imageSize + spacing),
          y,
          width: imageSize,
          height: imageSize,
          rotation: 0,
          zIndex: i,
        });
      }
    } else {
      const totalHeight = count * imageSize + (count - 1) * spacing;
      const startY = (canvasHeight - totalHeight) / 2;
      const x = (canvasWidth - imageSize) / 2;

      for (let i = 0; i < count; i++) {
        elements.push({
          imageUrl: analysis[i].url,
          x,
          y: startY + i * (imageSize + spacing),
          width: imageSize,
          height: imageSize,
          rotation: 0,
          zIndex: i,
        });
      }
    }

    return elements;
  }

  /**
   * Journaling layout generator
   */
  private generateJournalingLayout(count: number, analysis: ImageAnalysis[]): LayoutElement[] {
    const elements: LayoutElement[] = [];

    // Leave space for text on the right or bottom
    const imageSize = 220;
    const padding = 60;

    if (count === 2) {
      // Two images on left, text space on right
      elements.push({
        imageUrl: analysis[0].url,
        x: padding,
        y: padding,
        width: imageSize,
        height: imageSize,
        rotation: -3,
        zIndex: 0,
      });
      elements.push({
        imageUrl: analysis[1].url,
        x: padding,
        y: padding + imageSize + 40,
        width: imageSize,
        height: imageSize,
        rotation: 2,
        zIndex: 1,
      });
    } else {
      // Multiple images with text spaces
      const positions = [
        { x: 80, y: 80 },
        { x: 400, y: 100 },
        { x: 80, y: 360 },
        { x: 450, y: 380 },
      ];

      for (let i = 0; i < count; i++) {
        const pos = positions[i] || { x: 100 + i * 150, y: 200 };
        elements.push({
          imageUrl: analysis[i].url,
          x: pos.x,
          y: pos.y,
          width: imageSize * 0.8,
          height: imageSize * 0.8,
          rotation: (Math.random() - 0.5) * 8,
          zIndex: i,
        });
      }
    }

    return elements;
  }

  /**
   * Grid layout generator
   */
  private generateGridLayout(count: number, analysis: ImageAnalysis[]): LayoutElement[] {
    const elements: LayoutElement[] = [];
    const canvasWidth = 800;
    const canvasHeight = 600;
    const padding = 60;
    const spacing = 20;

    const cols = count === 4 ? 2 : count === 6 ? 3 : 2;
    const rows = Math.ceil(count / cols);

    const imageWidth = (canvasWidth - 2 * padding - (cols - 1) * spacing) / cols;
    const imageHeight = (canvasHeight - 2 * padding - (rows - 1) * spacing) / rows;

    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);

      elements.push({
        imageUrl: analysis[i].url,
        x: padding + col * (imageWidth + spacing),
        y: padding + row * (imageHeight + spacing),
        width: imageWidth,
        height: imageHeight,
        rotation: 0,
        zIndex: i,
      });
    }

    return elements;
  }

  /**
   * Generate caption for an image
   */
  async generateCaption(
    imageUrl: string,
    tone: 'cute' | 'aesthetic' | 'cinematic' | 'vintage' | 'poetic' | 'casual'
  ): Promise<string[]> {
    // Check cache first (24-hour TTL for semantic caching)
    const cacheKey = this.generateCaptionCacheKey(imageUrl, tone);
    const cachedCaptions = await cacheService.get<string[]>(cacheKey);
    
    if (cachedCaptions) {
      console.log('✅ Returning cached captions');
      return cachedCaptions;
    }

    const tonePrompts = {
      cute: 'Write a cute, playful caption that makes people smile',
      aesthetic: 'Write an aesthetic, artsy caption with a dreamy vibe',
      cinematic: 'Write a cinematic, dramatic caption that tells a story',
      vintage: 'Write a nostalgic, vintage-inspired caption',
      poetic: 'Write a poetic, lyrical caption with beautiful imagery',
      casual: 'Write a casual, friendly caption like talking to a friend',
    };

    const messages: ChatCompletionMessageParam[] = [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `${tonePrompts[tone]}. Generate 3-5 different caption options for this image. Each caption should be 20-200 characters. Return as JSON array: ["caption1", "caption2", ...]`,
          },
          {
            type: 'image_url',
            image_url: { url: imageUrl },
          },
        ],
      },
    ];

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4-vision-preview',
      messages,
      max_tokens: 300,
    });

    const content = response.choices[0]?.message?.content || '[]';
    const captions = JSON.parse(content);

    const finalCaptions = Array.isArray(captions) ? captions : [];

    // Cache the result for 24 hours (86400 seconds)
    await cacheService.set(cacheKey, finalCaptions, 86400);
    console.log('💾 Cached captions for 24 hours');

    return finalCaptions;
  }

  /**
   * Generate custom stickers using DALL-E 3
   */
  async generateStickers(
    theme: 'nature' | 'emoji' | 'doodle' | 'vintage' | 'kawaii' | 'abstract',
    count: number = 6
  ): Promise<Array<{ url: string; width: number; height: number }>> {
    const targetCount = Math.min(Math.max(count, 4), 8); // Ensure 4-8 stickers

    // Check cache first (24-hour TTL)
    const cacheKey = this.generateStickerCacheKey(theme, targetCount);
    const cachedStickers = await cacheService.get<Array<{ url: string; width: number; height: number }>>(cacheKey);
    
    if (cachedStickers) {
      console.log('✅ Returning cached stickers');
      return cachedStickers;
    }

    const stickers: Array<{ url: string; width: number; height: number }> = [];

    // Theme-specific prompts for DALL-E 3
    const themePrompts = {
      nature: 'cute nature-themed sticker with leaves, flowers, or animals, simple and clean design, transparent background, suitable for scrapbooking',
      emoji: 'playful emoji-style sticker with expressive face or symbol, bold colors, simple shapes, transparent background, perfect for digital scrapbooks',
      doodle: 'hand-drawn doodle style sticker with sketchy lines, whimsical and fun, black outlines, transparent background, scrapbook decoration',
      vintage: 'vintage retro sticker with nostalgic aesthetic, muted colors, classic design elements, transparent background, scrapbook embellishment',
      kawaii: 'adorable kawaii style sticker with cute characters or objects, pastel colors, big eyes, transparent background, Japanese cute aesthetic',
      abstract: 'abstract artistic sticker with geometric shapes or patterns, modern design, vibrant colors, transparent background, contemporary scrapbook art',
    };

    const basePrompt = themePrompts[theme];

    try {
      // Generate stickers in batches (DALL-E 3 generates 1 image per request)
      const generationPromises = [];

      for (let i = 0; i < targetCount; i++) {
        // Add variation to each prompt
        const variations = [
          'colorful and vibrant',
          'soft and gentle',
          'bold and striking',
          'delicate and detailed',
          'minimalist and clean',
          'playful and fun',
          'elegant and refined',
          'whimsical and charming',
        ];
        const variation = variations[i % variations.length];
        const prompt = `${basePrompt}, ${variation} style, high quality digital art, PNG format`;

        generationPromises.push(
          this.generateSingleSticker(prompt).catch((error) => {
            console.error(`Error generating sticker ${i + 1}:`, error);
            return null;
          })
        );
      }

      // Wait for all stickers to generate (with 15 second timeout)
      const results = await Promise.race([
        Promise.all(generationPromises),
        new Promise<null[]>((_, reject) =>
          setTimeout(() => reject(new Error('Sticker generation timeout')), 15000)
        ),
      ]);

      // Filter out failed generations and add successful ones
      for (const result of results) {
        if (result) {
          stickers.push(result);
        }
      }

      // If we got fewer than 4 stickers, throw error
      if (stickers.length < 4) {
        throw new Error('Failed to generate minimum number of stickers');
      }

      // Cache the result for 24 hours (86400 seconds)
      await cacheService.set(cacheKey, stickers, 86400);
      console.log('💾 Cached stickers for 24 hours');

      return stickers;
    } catch (error) {
      console.error('Error in generateStickers:', error);
      // Return fallback placeholder stickers
      const fallbackStickers = this.getFallbackStickers(targetCount, theme);
      
      // Cache fallback stickers for shorter time (1 hour)
      await cacheService.set(cacheKey, fallbackStickers, 3600);
      
      return fallbackStickers;
    }
  }

  /**
   * Generate a single sticker using DALL-E 3
   */
  private async generateSingleSticker(
    prompt: string
  ): Promise<{ url: string; width: number; height: number }> {
    try {
      const response = await this.openai.images.generate({
        model: 'dall-e-3',
        prompt: prompt,
        size: '1024x1024',
        quality: 'standard',
        n: 1,
      });

      if (!response.data || response.data.length === 0) {
        throw new Error('No image data in response');
      }

      const imageUrl = response.data[0]?.url;
      if (!imageUrl) {
        throw new Error('No image URL in response');
      }

      // In production, you would:
      // 1. Download the image from the URL
      // 2. Remove background using a service like remove.bg or rembg
      // 3. Resize to appropriate dimensions (100x100 to 500x500)
      // 4. Upload to S3
      // 5. Return the S3 URL

      // For now, return the DALL-E URL directly
      // Note: DALL-E URLs expire after 1 hour
      return {
        url: imageUrl,
        width: 512,
        height: 512,
      };
    } catch (error) {
      console.error('Error generating single sticker:', error);
      throw error;
    }
  }

  /**
   * Get fallback placeholder stickers when generation fails
   */
  private getFallbackStickers(
    count: number,
    theme: string
  ): Array<{ url: string; width: number; height: number }> {
    const stickers: Array<{ url: string; width: number; height: number }> = [];

    // Theme-specific colors for placeholders
    const themeColors = {
      nature: ['90EE90', '98FB98', '00FA9A', '00FF7F', '3CB371'],
      emoji: ['FFD700', 'FFA500', 'FF6347', 'FF69B4', '87CEEB'],
      doodle: ['000000', '333333', '666666', '999999', 'CCCCCC'],
      vintage: ['D2B48C', 'BC8F8F', 'F4A460', 'DEB887', 'D2691E'],
      kawaii: ['FFB6C1', 'FFC0CB', 'FFE4E1', 'FFDAB9', 'FFE4B5'],
      abstract: ['FF00FF', '00FFFF', 'FF1493', '00CED1', '9370DB'],
    };

    const colors = themeColors[theme as keyof typeof themeColors] || ['CCCCCC'];

    for (let i = 0; i < count; i++) {
      const color = colors[i % colors.length];
      stickers.push({
        url: `https://via.placeholder.com/400x400/${color}/FFFFFF?text=${theme}+${i + 1}`,
        width: 400,
        height: 400,
      });
    }

    return stickers;
  }
}

export const aiService = new AIService();

