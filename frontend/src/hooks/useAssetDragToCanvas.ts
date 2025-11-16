import { useCallback } from 'react';
import { useProjectStore } from '../stores/projectStore';
import type { Asset } from '../types/api';
import type { Element, ImageProperties, VideoProperties } from '../types';

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const useAssetDragToCanvas = () => {
  const { currentProject, currentPageId, addElement } = useProjectStore();

  const addAssetToCanvas = useCallback(
    (asset: Asset, position?: { x: number; y: number }) => {
      if (!currentProject || !currentPageId) {
        console.warn('No active project or page');
        return;
      }

      const isVideo = asset.mimeType.startsWith('video/');
      const isImage = asset.mimeType.startsWith('image/');

      if (!isImage && !isVideo) {
        console.warn('Asset type not supported for canvas');
        return;
      }

      // Calculate default position (center of canvas if not provided)
      const defaultX = position?.x ?? 100;
      const defaultY = position?.y ?? 100;

      // Calculate dimensions (maintain aspect ratio, max 400px width)
      const maxWidth = 400;
      let width = asset.width || maxWidth;
      let height = asset.height || maxWidth;

      if (width > maxWidth) {
        const ratio = maxWidth / width;
        width = maxWidth;
        height = height * ratio;
      }

      // Get current page to determine z-index
      const currentPage = currentProject.pages.find((p) => p.id === currentPageId);
      const maxZIndex = currentPage
        ? Math.max(...currentPage.elements.map((el) => el.zIndex), 0)
        : 0;

      // Create element based on asset type
      if (isImage) {
        const imageElement: Element = {
          id: generateId(),
          type: 'image',
          x: defaultX,
          y: defaultY,
          width,
          height,
          rotation: 0,
          zIndex: maxZIndex + 1,
          opacity: 1,
          locked: false,
          properties: {
            assetId: asset.id,
            url: asset.s3Url,
            filters: {
              brightness: 100,
              contrast: 100,
              saturation: 100,
              blur: 0,
            },
          } as ImageProperties,
        };

        addElement(currentPageId, imageElement);
      } else if (isVideo) {
        const videoElement: Element = {
          id: generateId(),
          type: 'video',
          x: defaultX,
          y: defaultY,
          width,
          height,
          rotation: 0,
          zIndex: maxZIndex + 1,
          opacity: 1,
          locked: false,
          properties: {
            assetId: asset.id,
            url: asset.s3Url,
            thumbnailUrl: asset.thumbnailUrl,
          },
        };

        addElement(currentPageId, videoElement);
      }
    },
    [currentProject, currentPageId, addElement]
  );

  const handleAssetDragStart = useCallback((asset: Asset, e: React.DragEvent) => {
    // Store asset data in drag event
    e.dataTransfer.setData('application/json', JSON.stringify(asset));
    e.dataTransfer.effectAllowed = 'copy';
  }, []);

  const handleCanvasDrop = useCallback(
    (e: React.DragEvent, canvasRef?: React.RefObject<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();

      try {
        const assetData = e.dataTransfer.getData('application/json');
        if (!assetData) return;

        const asset: Asset = JSON.parse(assetData);

        // Calculate drop position relative to canvas
        let x = e.clientX;
        let y = e.clientY;

        if (canvasRef?.current) {
          const rect = canvasRef.current.getBoundingClientRect();
          x = e.clientX - rect.left;
          y = e.clientY - rect.top;
        }

        addAssetToCanvas(asset, { x, y });
      } catch (error) {
        console.error('Failed to handle asset drop:', error);
      }
    },
    [addAssetToCanvas]
  );

  const handleCanvasDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  return {
    addAssetToCanvas,
    handleAssetDragStart,
    handleCanvasDrop,
    handleCanvasDragOver,
  };
};
