/**
 * Canvas Performance Optimization Utilities
 * 
 * This module provides utilities for optimizing canvas rendering performance:
 * - Layer caching for static elements
 * - Debounced re-renders during drag operations
 * - Progressive image loading
 */

import { useRef, useCallback, useEffect, useState } from 'react';
import type Konva from 'konva';

/**
 * Debounce function for canvas re-renders
 * Delays execution until after wait milliseconds have elapsed since the last call
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Hook for debounced canvas re-renders during drag operations
 * Reduces the frequency of re-renders to improve performance
 */
export function useDebouncedRender(delay: number = 16) {
  const [shouldRender, setShouldRender] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const triggerRender = useCallback(() => {
    setShouldRender(false);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      setShouldRender(true);
    }, delay);
  }, [delay]);
  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  
  return { shouldRender, triggerRender };
}

/**
 * Enable layer caching for static elements
 * Caches the layer to improve rendering performance
 */
export function enableLayerCaching(layer: Konva.Layer | null) {
  if (!layer) return;
  
  // Cache the layer
  layer.cache();
  
  // Enable hit graph for better performance
  layer.listening(true);
}

/**
 * Disable layer caching (e.g., when elements are being edited)
 */
export function disableLayerCaching(layer: Konva.Layer | null) {
  if (!layer) return;
  
  layer.clearCache();
}

/**
 * Hook for managing layer caching based on editing state
 */
export function useLayerCaching(
  layerRef: React.RefObject<Konva.Layer>,
  isEditing: boolean
) {
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    
    if (isEditing) {
      disableLayerCaching(layer);
    } else {
      // Delay caching to ensure all elements are rendered
      const timeout = setTimeout(() => {
        enableLayerCaching(layer);
      }, 100);
      
      return () => clearTimeout(timeout);
    }
  }, [layerRef, isEditing]);
}

/**
 * Progressive image loading hook
 * Loads a low-quality placeholder first, then the full image
 */
export function useProgressiveImage(
  src: string,
  placeholderSrc?: string
): {
  src: string;
  isLoading: boolean;
  error: Error | null;
} {
  const [currentSrc, setCurrentSrc] = useState(placeholderSrc || src);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  useEffect(() => {
    setIsLoading(true);
    setError(null);
    
    // Load placeholder first if provided
    if (placeholderSrc && placeholderSrc !== src) {
      const placeholderImg = new Image();
      placeholderImg.src = placeholderSrc;
      placeholderImg.onload = () => {
        setCurrentSrc(placeholderSrc);
      };
    }
    
    // Load full image
    const img = new Image();
    img.src = src;
    
    img.onload = () => {
      setCurrentSrc(src);
      setIsLoading(false);
    };
    
    img.onerror = (e) => {
      setError(new Error('Failed to load image'));
      setIsLoading(false);
    };
    
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src, placeholderSrc]);
  
  return { src: currentSrc, isLoading, error };
}

/**
 * Throttle function for limiting execution frequency
 * Ensures function is called at most once per specified interval
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Hook for throttled canvas operations
 */
export function useThrottledCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => void {
  const throttledFn = useRef(throttle(callback, delay));
  
  useEffect(() => {
    throttledFn.current = throttle(callback, delay);
  }, [callback, delay]);
  
  return useCallback((...args: Parameters<T>) => {
    throttledFn.current(...args);
  }, []);
}

/**
 * Optimize Konva stage for better performance
 */
export function optimizeStage(stage: Konva.Stage | null) {
  if (!stage) return;
  
  // Disable hit detection for better performance during drag
  stage.listening(true);
  
  // Use faster rendering mode
  stage.perfectDrawEnabled(false);
}

/**
 * Calculate if an element is visible in the viewport
 * Used for virtual scrolling optimization
 */
export function isElementInViewport(
  element: { x: number; y: number; width: number; height: number },
  viewport: { x: number; y: number; width: number; height: number; scale: number }
): boolean {
  const elementLeft = element.x * viewport.scale + viewport.x;
  const elementTop = element.y * viewport.scale + viewport.y;
  const elementRight = elementLeft + element.width * viewport.scale;
  const elementBottom = elementTop + element.height * viewport.scale;
  
  return (
    elementRight >= 0 &&
    elementLeft <= viewport.width &&
    elementBottom >= 0 &&
    elementTop <= viewport.height
  );
}
