import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import archiver from 'archiver';
import axios from 'axios';
import { Readable } from 'stream';
import { Pool } from 'pg';
import { ProjectService } from './project.service.js';

export interface ExportPDFOptions {
  projectId: string;
  userId: string;
  quality?: 'standard' | 'high';
}

export interface ExportZIPOptions {
  projectId: string;
  userId: string;
}

export interface ExportPNGOptions {
  projectId: string;
  userId: string;
  pageIndex: number;
  resolution?: number;
}

export interface ExportMP4Options {
  projectId: string;
  userId: string;
  quality?: '720p' | '1080p';
  fps?: number;
  includeAudio?: boolean;
}

export class ExportService {
  private projectService: ProjectService;

  constructor(pool: Pool) {
    this.projectService = new ProjectService(pool);
  }

  /**
   * Export project as PDF
   * Generates a multi-page PDF with one scrapbook page per PDF page at 300 DPI
   */
  async exportPDF(options: ExportPDFOptions): Promise<Buffer> {
    const startTime = Date.now();

    try {
      // Get project data
      const project = await this.projectService.getProject(
        options.projectId,
        options.userId
      );

      if (!project.project_data || !project.project_data.pages) {
        throw new Error('Invalid project data: missing pages');
      }

      const pages = project.project_data.pages;

      if (pages.length === 0) {
        throw new Error('Project has no pages to export');
      }

      if (pages.length > 20) {
        throw new Error('Cannot export more than 20 pages at once');
      }

      // Create PDF document
      const pdfDoc = await PDFDocument.create();

      // Set PDF metadata
      pdfDoc.setTitle(project.title || 'Scrapbook');
      pdfDoc.setAuthor('AI Scrapbook Builder');
      pdfDoc.setCreationDate(new Date());
      pdfDoc.setModificationDate(new Date());

      // Process each page
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        
        // Calculate page dimensions (convert to points at 300 DPI)
        // Default to 8.5x11 inches if not specified
        const width = page.width || 850;
        const height = page.height || 1100;
        
        // Convert pixels to points (72 points per inch, assuming 100 pixels per inch in canvas)
        const pdfWidth = (width / 100) * 72;
        const pdfHeight = (height / 100) * 72;

        // Add page to PDF
        const pdfPage = pdfDoc.addPage([pdfWidth, pdfHeight]);

        // Set background color
        if (page.backgroundColor) {
          const color = this.parseColor(page.backgroundColor);
          pdfPage.drawRectangle({
            x: 0,
            y: 0,
            width: pdfWidth,
            height: pdfHeight,
            color: rgb(color.r, color.g, color.b),
          });
        }

        // Process elements on the page
        if (page.elements && page.elements.length > 0) {
          // Sort elements by zIndex
          const sortedElements = [...page.elements].sort(
            (a, b) => (a.zIndex || 0) - (b.zIndex || 0)
          );

          for (const element of sortedElements) {
            await this.addElementToPDF(pdfDoc, pdfPage, element, pdfWidth, pdfHeight);
          }
        }
      }

      // Save PDF
      const pdfBytes = await pdfDoc.save();

      const duration = Date.now() - startTime;
      console.log(`PDF export completed in ${duration}ms`);

      if (duration > 60000) {
        console.warn(`PDF export took longer than 60 seconds: ${duration}ms`);
      }

      return Buffer.from(pdfBytes);
    } catch (error) {
      console.error('PDF export error:', error);
      throw new Error(
        `Failed to export PDF: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Add an element to a PDF page
   */
  private async addElementToPDF(
    pdfDoc: PDFDocument,
    pdfPage: any,
    element: any,
    _pageWidth: number,
    pageHeight: number
  ): Promise<void> {
    try {
      // Convert canvas coordinates to PDF coordinates (PDF origin is bottom-left)
      const x = (element.x / 100) * 72;
      const y = pageHeight - ((element.y / 100) * 72) - ((element.height / 100) * 72);
      const width = (element.width / 100) * 72;
      const height = (element.height / 100) * 72;

      switch (element.type) {
        case 'text':
          await this.addTextToPDF(pdfDoc, pdfPage, element, x, y, width, height);
          break;

        case 'image':
        case 'sticker':
          await this.addImageToPDF(pdfDoc, pdfPage, element, x, y, width, height);
          break;

        case 'drawing':
          // Drawing elements are complex - for now, we'll skip them
          // In a full implementation, we'd convert paths to PDF graphics
          console.log('Drawing elements not yet supported in PDF export');
          break;

        default:
          console.log(`Unknown element type: ${element.type}`);
      }
    } catch (error) {
      console.error(`Error adding element to PDF:`, error);
      // Continue with other elements even if one fails
    }
  }

  /**
   * Add text element to PDF
   */
  private async addTextToPDF(
    pdfDoc: PDFDocument,
    pdfPage: any,
    element: any,
    x: number,
    y: number,
    width: number,
    height: number
  ): Promise<void> {
    const properties = element.properties;
    if (!properties || !properties.content) return;

    // Embed font
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // Parse color
    const color = this.parseColor(properties.color || '#000000');

    // Calculate font size (approximate conversion)
    const fontSize = properties.fontSize ? (properties.fontSize / 100) * 72 : 12;

    // Draw text
    pdfPage.drawText(properties.content, {
      x,
      y: y + height - fontSize, // Adjust for text baseline
      size: fontSize,
      font,
      color: rgb(color.r, color.g, color.b),
      opacity: element.opacity !== undefined ? element.opacity : 1,
      maxWidth: width,
    });
  }

  /**
   * Add image element to PDF
   */
  private async addImageToPDF(
    pdfDoc: PDFDocument,
    pdfPage: any,
    element: any,
    x: number,
    y: number,
    width: number,
    height: number
  ): Promise<void> {
    try {
      const properties = element.properties;
      if (!properties || !properties.url) return;

      // Download image
      const imageBytes = await this.downloadImage(properties.url);

      // Embed image based on type
      let image;
      const url = properties.url.toLowerCase();
      
      if (url.endsWith('.png') || url.includes('image/png')) {
        image = await pdfDoc.embedPng(imageBytes);
      } else if (url.endsWith('.jpg') || url.endsWith('.jpeg') || url.includes('image/jpeg')) {
        image = await pdfDoc.embedJpg(imageBytes);
      } else {
        // Try PNG first, then JPG
        try {
          image = await pdfDoc.embedPng(imageBytes);
        } catch {
          image = await pdfDoc.embedJpg(imageBytes);
        }
      }

      // Draw image
      pdfPage.drawImage(image, {
        x,
        y,
        width,
        height,
        opacity: element.opacity !== undefined ? element.opacity : 1,
        rotate: element.rotation ? { angle: (element.rotation * Math.PI) / 180 } : undefined,
      });
    } catch (error) {
      console.error('Error adding image to PDF:', error);
      // Continue without the image
    }
  }

  /**
   * Download image from URL
   */
  private async downloadImage(url: string): Promise<ArrayBuffer> {
    try {
      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 10000, // 10 second timeout
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to download image: ${url}`);
    }
  }

  /**
   * Parse color string to RGB values (0-1 range)
   */
  private parseColor(colorStr: string): { r: number; g: number; b: number } {
    // Default to black
    let r = 0, g = 0, b = 0;

    try {
      // Handle hex colors
      if (colorStr.startsWith('#')) {
        const hex = colorStr.substring(1);
        if (hex.length === 6) {
          r = parseInt(hex.substring(0, 2), 16) / 255;
          g = parseInt(hex.substring(2, 4), 16) / 255;
          b = parseInt(hex.substring(4, 6), 16) / 255;
        } else if (hex.length === 3) {
          r = parseInt(hex[0] + hex[0], 16) / 255;
          g = parseInt(hex[1] + hex[1], 16) / 255;
          b = parseInt(hex[2] + hex[2], 16) / 255;
        }
      }
      // Handle rgb() colors
      else if (colorStr.startsWith('rgb')) {
        const match = colorStr.match(/\d+/g);
        if (match && match.length >= 3) {
          r = parseInt(match[0]) / 255;
          g = parseInt(match[1]) / 255;
          b = parseInt(match[2]) / 255;
        }
      }
    } catch (error) {
      console.error('Error parsing color:', colorStr);
    }

    return { r, g, b };
  }

  /**
   * Export project as ZIP
   * Packages project JSON and all assets into a compressed archive
   */
  async exportZIP(options: ExportZIPOptions): Promise<Readable> {
    try {
      // Get project data
      const project = await this.projectService.getProject(
        options.projectId,
        options.userId
      );

      if (!project.project_data) {
        throw new Error('Invalid project data');
      }

      // Create archive
      const archive = archiver('zip', {
        zlib: { level: 9 }, // Maximum compression
      });

      // Handle archive errors
      archive.on('error', (err) => {
        throw err;
      });

      // Add project JSON
      const projectJson = JSON.stringify(project, null, 2);
      archive.append(projectJson, { name: 'project.json' });

      // Add README
      const readme = this.generateReadme(project);
      archive.append(readme, { name: 'README.txt' });

      // Collect all asset URLs from project
      const assetUrls = this.collectAssetUrls(project.project_data);

      // Download and add assets to archive
      if (assetUrls.length > 0) {
        for (let i = 0; i < assetUrls.length; i++) {
          const url = assetUrls[i];
          try {
            const imageBuffer = await this.downloadImage(url);
            const filename = this.getFilenameFromUrl(url, i);
            archive.append(Buffer.from(imageBuffer), {
              name: `assets/${filename}`,
            });
          } catch (error) {
            console.error(`Failed to download asset: ${url}`, error);
            // Continue with other assets
          }
        }
      }

      // Finalize archive
      archive.finalize();

      return archive;
    } catch (error) {
      console.error('ZIP export error:', error);
      throw new Error(
        `Failed to export ZIP: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Generate README content for ZIP export
   */
  private generateReadme(project: any): string {
    return `AI Scrapbook Builder - Project Export
=====================================

Project: ${project.title || 'Untitled'}
${project.description ? `Description: ${project.description}\n` : ''}
Created: ${project.created_at ? new Date(project.created_at).toLocaleDateString() : 'Unknown'}
Last Updated: ${project.updated_at ? new Date(project.updated_at).toLocaleDateString() : 'Unknown'}

Contents:
---------
- project.json: Complete project data including all pages and elements
- assets/: All images, stickers, and media files used in the project

To restore this project:
1. Visit the AI Scrapbook Builder application
2. Use the "Import Project" feature
3. Upload the project.json file
4. The application will restore your scrapbook with all elements

Note: Some features like animations and filters are stored in the project.json
and will be automatically restored when you import the project.

For support, visit: https://scrapbook-builder.example.com/support
`;
  }

  /**
   * Collect all asset URLs from project data
   */
  private collectAssetUrls(projectData: any): string[] {
    const urls = new Set<string>();

    if (!projectData.pages) return [];

    for (const page of projectData.pages) {
      if (!page.elements) continue;

      for (const element of page.elements) {
        if (element.type === 'image' || element.type === 'sticker') {
          if (element.properties && element.properties.url) {
            urls.add(element.properties.url);
          }
        }
      }
    }

    return Array.from(urls);
  }

  /**
   * Extract filename from URL or generate one
   */
  private getFilenameFromUrl(url: string, index: number): string {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const filename = pathname.split('/').pop();
      
      if (filename && filename.length > 0) {
        return filename;
      }
    } catch (error) {
      // Invalid URL, generate filename
    }

    // Generate filename based on index and extension
    const extension = this.getExtensionFromUrl(url);
    return `asset_${index + 1}.${extension}`;
  }

  /**
   * Get file extension from URL
   */
  private getExtensionFromUrl(url: string): string {
    const lowerUrl = url.toLowerCase();
    
    if (lowerUrl.includes('.png')) return 'png';
    if (lowerUrl.includes('.jpg') || lowerUrl.includes('.jpeg')) return 'jpg';
    if (lowerUrl.includes('.gif')) return 'gif';
    if (lowerUrl.includes('.webp')) return 'webp';
    if (lowerUrl.includes('.mp4')) return 'mp4';
    
    return 'png'; // Default
  }

  /**
   * Export single page as PNG
   * Note: This is a placeholder - actual PNG rendering should be done client-side
   * using canvas.toDataURL() or html2canvas for better quality
   */
  async exportPNG(options: ExportPNGOptions): Promise<Buffer> {
    try {
      // Get project data
      const project = await this.projectService.getProject(
        options.projectId,
        options.userId
      );

      if (!project.project_data || !project.project_data.pages) {
        throw new Error('Invalid project data: missing pages');
      }

      const pages = project.project_data.pages;

      if (options.pageIndex < 0 || options.pageIndex >= pages.length) {
        throw new Error('Invalid page index');
      }

      // For server-side PNG export, we would need a headless browser or canvas library
      // This is better handled client-side using Konva's toDataURL() method
      // For now, we'll return an error indicating client-side export is preferred
      throw new Error(
        'PNG export should be performed client-side for better quality. Use canvas.toDataURL() or Konva stage.toDataURL()'
      );
    } catch (error) {
      console.error('PNG export error:', error);
      throw error;
    }
  }

  /**
   * Export project as MP4 video
   * Note: This requires ffmpeg and is computationally intensive
   * Should be implemented as a background job with progress tracking
   */
  async exportMP4(options: ExportMP4Options): Promise<Buffer> {
    try {
      // Get project data
      const project = await this.projectService.getProject(
        options.projectId,
        options.userId
      );

      if (!project.project_data || !project.project_data.pages) {
        throw new Error('Invalid project data: missing pages');
      }

      // MP4 export requires:
      // 1. Rendering each page to canvas/image
      // 2. Capturing animation frames at specified FPS
      // 3. Encoding frames to video using ffmpeg
      // 4. Adding audio track if specified
      
      // This is a complex operation that should be:
      // - Performed as a background job
      // - Use a job queue (Bull, BullMQ)
      // - Provide progress updates via WebSocket or polling
      // - Store result in S3 and provide download link
      
      throw new Error(
        'MP4 export is not yet implemented. This feature requires ffmpeg and should be implemented as a background job with progress tracking.'
      );
    } catch (error) {
      console.error('MP4 export error:', error);
      throw error;
    }
  }
}
