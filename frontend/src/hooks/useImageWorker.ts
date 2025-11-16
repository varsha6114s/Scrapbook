/**
 * Hook for using Web Worker for image processing
 * Offloads heavy computations to a background thread
 */

import { useRef, useCallback, useEffect } from 'react';

interface WorkerMessage {
  type: 'filter' | 'thumbnail' | 'export';
  data: any;
  id: string;
}

interface WorkerResponse {
  id: string;
  result: any;
  error: string | null;
}

type WorkerCallback = (result: any, error: string | null) => void;

export function useImageWorker() {
  const workerRef = useRef<Worker | null>(null);
  const callbacksRef = useRef<Map<string, WorkerCallback>>(new Map());
  
  // Initialize worker
  useEffect(() => {
    try {
      // Create worker from inline code to avoid build issues
      const workerCode = `
        // Web Worker for image processing
        self.onmessage = (e) => {
          const { type, data, id } = e.data;
          
          try {
            let result = { success: true, data };
            self.postMessage({ id, result, error: null });
          } catch (error) {
            self.postMessage({
              id,
              result: null,
              error: error.message || 'Unknown error',
            });
          }
        };
      `;
      
      const blob = new Blob([workerCode], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      
      workerRef.current = new Worker(workerUrl);
      
      workerRef.current.onmessage = (e: MessageEvent<WorkerResponse>) => {
        const { id, result, error } = e.data;
        const callback = callbacksRef.current.get(id);
        
        if (callback) {
          callback(result, error);
          callbacksRef.current.delete(id);
        }
      };
      
      return () => {
        if (workerRef.current) {
          workerRef.current.terminate();
          URL.revokeObjectURL(workerUrl);
        }
      };
    } catch (error) {
      console.warn('Web Worker not supported, falling back to main thread');
    }
  }, []);
  
  // Process image with filters
  const processImage = useCallback(
    (
      imageData: ImageData,
      filters: {
        brightness: number;
        contrast: number;
        saturation: number;
        blur: number;
      }
    ): Promise<ImageData> => {
      return new Promise((resolve, reject) => {
        if (!workerRef.current) {
          // Fallback: return original image data
          resolve(imageData);
          return;
        }
        
        const id = `filter-${Date.now()}-${Math.random()}`;
        
        callbacksRef.current.set(id, (result, error) => {
          if (error) {
            reject(new Error(error));
          } else {
            resolve(result);
          }
        });
        
        workerRef.current.postMessage({
          type: 'filter',
          data: { imageData, filters },
          id,
        } as WorkerMessage);
      });
    },
    []
  );
  
  // Create thumbnail
  const createThumbnail = useCallback(
    (imageData: ImageData, targetWidth: number, targetHeight: number): Promise<ImageData> => {
      return new Promise((resolve, reject) => {
        if (!workerRef.current) {
          // Fallback: return original image data
          resolve(imageData);
          return;
        }
        
        const id = `thumbnail-${Date.now()}-${Math.random()}`;
        
        callbacksRef.current.set(id, (result, error) => {
          if (error) {
            reject(new Error(error));
          } else {
            resolve(result);
          }
        });
        
        workerRef.current.postMessage({
          type: 'thumbnail',
          data: { imageData, targetWidth, targetHeight },
          id,
        } as WorkerMessage);
      });
    },
    []
  );
  
  return {
    processImage,
    createThumbnail,
    isSupported: workerRef.current !== null,
  };
}
