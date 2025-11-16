import { useState, useCallback } from 'react';
import type { Element, ElementType } from '../types';

interface DragPreview {
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  data?: any;
}

export const useCanvasDragDrop = () => {
  const [dragPreview, setDragPreview] = useState<DragPreview | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const handleDragStart = useCallback((type: ElementType, data?: any) => {
    setIsDragging(true);
    setDragPreview({
      type,
      x: 0,
      y: 0,
      width: type === 'text' ? 200 : 150,
      height: type === 'text' ? 50 : 150,
      data,
    });
  }, []);
  
  const handleDragMove = useCallback((x: number, y: number) => {
    if (dragPreview) {
      setDragPreview(prev => prev ? { ...prev, x, y } : null);
    }
  }, [dragPreview]);
  
  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setDragPreview(null);
  }, []);
  
  const createElementFromDrop = useCallback((
    type: ElementType,
    x: number,
    y: number,
    data?: any
  ): Partial<Element> => {
    const baseElement = {
      type,
      x,
      y,
      rotation: 0,
      opacity: 1,
      locked: false,
      zIndex: Date.now(),
    };
    
    switch (type) {
      case 'image':
        return {
          ...baseElement,
          width: 300,
          height: 300,
          properties: {
            assetId: data?.assetId || '',
            url: data?.url || '',
            filters: {
              brightness: 100,
              contrast: 100,
              saturation: 100,
              blur: 0,
            },
          },
        };
        
      case 'text':
        return {
          ...baseElement,
          width: 200,
          height: 50,
          properties: {
            content: data?.content || 'New Text',
            fontFamily: 'Arial',
            fontSize: 24,
            fontWeight: 'normal' as const,
            color: '#000000',
            align: 'left' as const,
            lineHeight: 1.2,
          },
        };
        
      case 'sticker':
        return {
          ...baseElement,
          width: 150,
          height: 150,
          properties: {
            assetId: data?.assetId || '',
            url: data?.url || '',
          },
        };
        
      case 'video':
        return {
          ...baseElement,
          width: 400,
          height: 300,
          properties: {
            assetId: data?.assetId || '',
            url: data?.url || '',
            thumbnailUrl: data?.thumbnailUrl,
            duration: data?.duration,
          },
        };
        
      case 'drawing':
        return {
          ...baseElement,
          width: 300,
          height: 300,
          properties: {
            paths: [],
            strokeColor: '#000000',
            strokeWidth: 2,
            opacity: 1,
          },
        };
        
      default:
        return baseElement;
    }
  }, []);
  
  return {
    isDragging,
    dragPreview,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    createElementFromDrop,
  };
};
