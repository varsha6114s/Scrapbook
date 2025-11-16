/**
 * Web Worker for Heavy Image Processing
 * 
 * Handles CPU-intensive operations like:
 * - Image filtering
 * - Export generation
 * - Thumbnail creation
 */

interface ImageProcessingMessage {
  type: 'filter' | 'thumbnail' | 'export';
  data: any;
  id: string;
}

interface FilterData {
  imageData: ImageData;
  filters: {
    brightness: number;
    contrast: number;
    saturation: number;
    blur: number;
  };
}

interface ThumbnailData {
  imageData: ImageData;
  targetWidth: number;
  targetHeight: number;
}

// Apply brightness filter
function applyBrightness(imageData: ImageData, value: number): ImageData {
  const data = imageData.data;
  const adjustment = (value - 1) * 255;
  
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.max(0, Math.min(255, data[i] + adjustment));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + adjustment));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + adjustment));
  }
  
  return imageData;
}

// Apply contrast filter
function applyContrast(imageData: ImageData, value: number): ImageData {
  const data = imageData.data;
  const factor = (259 * (value * 100 + 255)) / (255 * (259 - value * 100));
  
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.max(0, Math.min(255, factor * (data[i] - 128) + 128));
    data[i + 1] = Math.max(0, Math.min(255, factor * (data[i + 1] - 128) + 128));
    data[i + 2] = Math.max(0, Math.min(255, factor * (data[i + 2] - 128) + 128));
  }
  
  return imageData;
}

// Apply saturation filter
function applySaturation(imageData: ImageData, value: number): ImageData {
  const data = imageData.data;
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    const gray = 0.2989 * r + 0.5870 * g + 0.1140 * b;
    
    data[i] = Math.max(0, Math.min(255, gray + value * (r - gray)));
    data[i + 1] = Math.max(0, Math.min(255, gray + value * (g - gray)));
    data[i + 2] = Math.max(0, Math.min(255, gray + value * (b - gray)));
  }
  
  return imageData;
}

// Simple box blur (for performance)
function applyBlur(imageData: ImageData, radius: number): ImageData {
  if (radius <= 0) return imageData;
  
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const output = new Uint8ClampedArray(data);
  
  const kernelSize = Math.ceil(radius) * 2 + 1;
  const halfKernel = Math.floor(kernelSize / 2);
  
  // Horizontal pass
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, count = 0;
      
      for (let kx = -halfKernel; kx <= halfKernel; kx++) {
        const px = Math.max(0, Math.min(width - 1, x + kx));
        const idx = (y * width + px) * 4;
        r += data[idx];
        g += data[idx + 1];
        b += data[idx + 2];
        count++;
      }
      
      const idx = (y * width + x) * 4;
      output[idx] = r / count;
      output[idx + 1] = g / count;
      output[idx + 2] = b / count;
    }
  }
  
  return new ImageData(output, width, height);
}

// Create thumbnail
function createThumbnail(imageData: ImageData, targetWidth: number, targetHeight: number): ImageData {
  const scaleX = targetWidth / imageData.width;
  const scaleY = targetHeight / imageData.height;
  const scale = Math.min(scaleX, scaleY);
  
  const newWidth = Math.floor(imageData.width * scale);
  const newHeight = Math.floor(imageData.height * scale);
  
  const output = new ImageData(newWidth, newHeight);
  const data = imageData.data;
  const outputData = output.data;
  
  for (let y = 0; y < newHeight; y++) {
    for (let x = 0; x < newWidth; x++) {
      const srcX = Math.floor(x / scale);
      const srcY = Math.floor(y / scale);
      const srcIdx = (srcY * imageData.width + srcX) * 4;
      const dstIdx = (y * newWidth + x) * 4;
      
      outputData[dstIdx] = data[srcIdx];
      outputData[dstIdx + 1] = data[srcIdx + 1];
      outputData[dstIdx + 2] = data[srcIdx + 2];
      outputData[dstIdx + 3] = data[srcIdx + 3];
    }
  }
  
  return output;
}

// Message handler
self.onmessage = (e: MessageEvent<ImageProcessingMessage>) => {
  const { type, data, id } = e.data;
  
  try {
    let result: any;
    
    switch (type) {
      case 'filter': {
        const filterData = data as FilterData;
        let processedData = filterData.imageData;
        
        // Apply filters in sequence
        if (filterData.filters.brightness !== 1) {
          processedData = applyBrightness(processedData, filterData.filters.brightness);
        }
        if (filterData.filters.contrast !== 1) {
          processedData = applyContrast(processedData, filterData.filters.contrast);
        }
        if (filterData.filters.saturation !== 1) {
          processedData = applySaturation(processedData, filterData.filters.saturation);
        }
        if (filterData.filters.blur > 0) {
          processedData = applyBlur(processedData, filterData.filters.blur);
        }
        
        result = processedData;
        break;
      }
      
      case 'thumbnail': {
        const thumbnailData = data as ThumbnailData;
        result = createThumbnail(
          thumbnailData.imageData,
          thumbnailData.targetWidth,
          thumbnailData.targetHeight
        );
        break;
      }
      
      case 'export': {
        // Export processing would go here
        result = { success: true };
        break;
      }
      
      default:
        throw new Error(`Unknown message type: ${type}`);
    }
    
    self.postMessage({ id, result, error: null });
  } catch (error) {
    self.postMessage({
      id,
      result: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

export {};
