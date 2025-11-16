import type { Page } from '../types';

/**
 * Export a page to PNG using canvas rendering
 * @param page - The page to export
 * @param scale - Resolution scale (1 = standard, 2 = 2x, 3 = 3x)
 * @returns Promise<Blob> - PNG image blob
 */
export const exportPageToPng = async (
  page: Page,
  scale: number = 2
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    try {
      // Create an offscreen canvas
      const canvas = document.createElement('canvas');
      canvas.width = page.width * scale;
      canvas.height = page.height * scale;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Failed to get canvas context');
      }
      
      // Scale context for high resolution
      ctx.scale(scale, scale);
      
      // Draw background
      ctx.fillStyle = page.backgroundColor;
      ctx.fillRect(0, 0, page.width, page.height);
      
      const renderElements = async () => {
        // Sort elements by zIndex
        const sortedElements = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);
        
        // Render each element
        for (const element of sortedElements) {
          ctx.save();
          
          // Apply transformations
          ctx.globalAlpha = element.opacity;
          ctx.translate(element.x + element.width / 2, element.y + element.height / 2);
          ctx.rotate((element.rotation * Math.PI) / 180);
          ctx.translate(-element.width / 2, -element.height / 2);
          
          try {
            switch (element.type) {
              case 'image':
              case 'sticker':
                await renderImageElement(ctx, element);
                break;
              case 'text':
                renderTextElement(ctx, element);
                break;
              case 'drawing':
                renderDrawingElement(ctx, element);
                break;
              case 'video':
                // Video elements show as thumbnail
                await renderVideoElement(ctx, element);
                break;
            }
          } catch (err) {
            console.error(`Failed to render element ${element.id}:`, err);
          }
          
          ctx.restore();
        }
        
        // Convert canvas to blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to create blob from canvas'));
            }
          },
          'image/png',
          1.0
        );
      };
      
      // Draw background image if exists
      if (page.backgroundImage) {
        const bgImg = new Image();
        bgImg.crossOrigin = 'anonymous';
        bgImg.onload = () => {
          ctx.drawImage(bgImg, 0, 0, page.width, page.height);
          renderElements();
        };
        bgImg.onerror = () => {
          // Continue without background image
          renderElements();
        };
        bgImg.src = page.backgroundImage;
      } else {
        renderElements();
      }
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Render an image or sticker element
 */
const renderImageElement = async (
  ctx: CanvasRenderingContext2D,
  element: any
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      try {
        // Apply filters if any
        if (element.properties.filters) {
          applyFilters(ctx, element.properties.filters);
        }
        
        // Apply shadow if any
        if (element.properties.shadow) {
          const shadow = element.properties.shadow;
          ctx.shadowColor = shadow.color;
          ctx.shadowBlur = shadow.blur;
          ctx.shadowOffsetX = shadow.offsetX;
          ctx.shadowOffsetY = shadow.offsetY;
        }
        
        // Handle crop
        if (element.properties.crop) {
          const crop = element.properties.crop;
          ctx.drawImage(
            img,
            crop.x,
            crop.y,
            crop.width,
            crop.height,
            0,
            0,
            element.width,
            element.height
          );
        } else {
          ctx.drawImage(img, 0, 0, element.width, element.height);
        }
        
        resolve();
      } catch (err) {
        reject(err);
      }
    };
    
    img.onerror = () => {
      // Draw placeholder rectangle
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(0, 0, element.width, element.height);
      ctx.strokeStyle = '#9ca3af';
      ctx.strokeRect(0, 0, element.width, element.height);
      resolve();
    };
    
    img.src = element.properties.url;
  });
};

/**
 * Render a text element
 */
const renderTextElement = (ctx: CanvasRenderingContext2D, element: any): void => {
  const props = element.properties;
  
  ctx.font = `${props.fontWeight || 'normal'} ${props.fontSize}px ${props.fontFamily || 'Arial'}`;
  ctx.fillStyle = props.color;
  ctx.textAlign = props.align || 'left';
  ctx.textBaseline = 'top';
  
  // Apply shadow if any
  if (element.properties.shadow) {
    const shadow = element.properties.shadow;
    ctx.shadowColor = shadow.color;
    ctx.shadowBlur = shadow.blur;
    ctx.shadowOffsetX = shadow.offsetX;
    ctx.shadowOffsetY = shadow.offsetY;
  }
  
  // Handle multi-line text
  const lines = props.content.split('\n');
  const lineHeight = props.lineHeight || props.fontSize * 1.2;
  
  lines.forEach((line: string, index: number) => {
    const y = index * lineHeight;
    
    switch (props.align) {
      case 'center':
        ctx.fillText(line, element.width / 2, y);
        break;
      case 'right':
        ctx.fillText(line, element.width, y);
        break;
      default:
        ctx.fillText(line, 0, y);
    }
  });
};

/**
 * Render a drawing element
 */
const renderDrawingElement = (ctx: CanvasRenderingContext2D, element: any): void => {
  const props = element.properties;
  
  ctx.strokeStyle = props.strokeColor;
  ctx.lineWidth = props.strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = props.opacity;
  
  props.paths.forEach((path: any) => {
    if (path.points.length < 2) return;
    
    ctx.beginPath();
    ctx.moveTo(path.points[0].x, path.points[0].y);
    
    for (let i = 1; i < path.points.length; i++) {
      ctx.lineTo(path.points[i].x, path.points[i].y);
    }
    
    ctx.stroke();
  });
};

/**
 * Render a video element (as thumbnail)
 */
const renderVideoElement = async (
  ctx: CanvasRenderingContext2D,
  element: any
): Promise<void> => {
  // For video elements, we'll render a placeholder or thumbnail
  return new Promise((resolve) => {
    if (element.properties.thumbnailUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        ctx.drawImage(img, 0, 0, element.width, element.height);
        
        // Draw play icon overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.beginPath();
        ctx.arc(element.width / 2, element.height / 2, 30, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.moveTo(element.width / 2 - 10, element.height / 2 - 15);
        ctx.lineTo(element.width / 2 - 10, element.height / 2 + 15);
        ctx.lineTo(element.width / 2 + 15, element.height / 2);
        ctx.closePath();
        ctx.fill();
        
        resolve();
      };
      
      img.onerror = () => {
        drawVideoPlaceholder(ctx, element);
        resolve();
      };
      
      img.src = element.properties.thumbnailUrl;
    } else {
      drawVideoPlaceholder(ctx, element);
      resolve();
    }
  });
};

/**
 * Draw a placeholder for video elements
 */
const drawVideoPlaceholder = (ctx: CanvasRenderingContext2D, element: any): void => {
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, element.width, element.height);
  
  // Draw play icon
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(element.width / 2, element.height / 2, 30, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.moveTo(element.width / 2 - 10, element.height / 2 - 15);
  ctx.lineTo(element.width / 2 - 10, element.height / 2 + 15);
  ctx.lineTo(element.width / 2 + 15, element.height / 2);
  ctx.closePath();
  ctx.fill();
};

/**
 * Apply CSS filters to canvas context
 */
const applyFilters = (ctx: CanvasRenderingContext2D, filters: any): void => {
  const filterParts: string[] = [];
  
  if (filters.brightness !== undefined && filters.brightness !== 1) {
    filterParts.push(`brightness(${filters.brightness})`);
  }
  if (filters.contrast !== undefined && filters.contrast !== 1) {
    filterParts.push(`contrast(${filters.contrast})`);
  }
  if (filters.saturation !== undefined && filters.saturation !== 1) {
    filterParts.push(`saturate(${filters.saturation})`);
  }
  if (filters.blur !== undefined && filters.blur > 0) {
    filterParts.push(`blur(${filters.blur}px)`);
  }
  if (filters.hueRotate !== undefined && filters.hueRotate !== 0) {
    filterParts.push(`hue-rotate(${filters.hueRotate}deg)`);
  }
  if (filters.grayscale !== undefined && filters.grayscale > 0) {
    filterParts.push(`grayscale(${filters.grayscale})`);
  }
  if (filters.sepia !== undefined && filters.sepia > 0) {
    filterParts.push(`sepia(${filters.sepia})`);
  }
  
  if (filterParts.length > 0) {
    ctx.filter = filterParts.join(' ');
  }
};

/**
 * Download a blob as a file
 */
export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Export all pages to PNG files
 */
export const exportAllPagesToPng = async (
  pages: Page[],
  projectTitle: string,
  scale: number = 2,
  onProgress?: (current: number, total: number) => void
): Promise<void> => {
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    
    if (onProgress) {
      onProgress(i + 1, pages.length);
    }
    
    try {
      const blob = await exportPageToPng(page, scale);
      const filename = `${projectTitle}-page-${i + 1}.png`;
      downloadBlob(blob, filename);
      
      // Small delay between downloads to avoid browser blocking
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`Failed to export page ${i + 1}:`, error);
    }
  }
};
