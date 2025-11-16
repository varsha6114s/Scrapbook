import { useCallback } from 'react';
import { useProjectStore } from '../stores/projectStore';
import type { LayoutOption } from '../types/api';
import type { Element, ImageProperties } from '../types';

/**
 * Hook to apply AI-generated layouts to the canvas
 */
export const useLayoutApplication = () => {
  const { currentProject, currentPageId, addElement, clearSelection } = useProjectStore();

  const applyLayout = useCallback(
    (layout: LayoutOption) => {
      if (!currentProject || !currentPageId) {
        console.error('No project or page selected');
        return;
      }

      // Clear current selection
      clearSelection();

      // Get the current page
      const currentPage = currentProject.pages.find((p) => p.id === currentPageId);
      if (!currentPage) {
        console.error('Current page not found');
        return;
      }

      // Calculate the highest z-index on the current page
      const maxZIndex = currentPage.elements.length > 0
        ? Math.max(...currentPage.elements.map((el) => el.zIndex))
        : 0;

      // Add each element from the layout to the canvas
      layout.elements.forEach((layoutElement, index) => {
        // Generate unique ID for the element
        const elementId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Extract image URL from the layout element
        const imageUrl =
          (layoutElement.properties as any)?.url ||
          (layoutElement as any).imageUrl ||
          '';

        if (!imageUrl) {
          console.warn('No image URL found for layout element', layoutElement);
          return;
        }

        // Create the element with proper typing
        const element: Element = {
          id: elementId,
          type: 'image',
          x: layoutElement.x || 0,
          y: layoutElement.y || 0,
          width: layoutElement.width || 200,
          height: layoutElement.height || 200,
          rotation: layoutElement.rotation || 0,
          zIndex: maxZIndex + index + 1,
          opacity: layoutElement.opacity || 1,
          locked: false,
          properties: {
            assetId: '', // Will be populated if asset exists
            url: imageUrl,
            filters: {
              brightness: 0,
              contrast: 0,
              saturation: 0,
              blur: 0,
              preset: undefined,
            },
          } as ImageProperties,
        };

        // Add the element to the page
        addElement(currentPageId, element);
      });

      console.log(`Applied ${layout.style} layout with ${layout.elements.length} elements`);
    },
    [currentProject, currentPageId, addElement, clearSelection]
  );

  const applyLayoutWithTransition = useCallback(
    async (layout: LayoutOption) => {
      // Apply the layout
      applyLayout(layout);

      // Optional: Add a smooth transition effect
      // This could be enhanced with animations in the future
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          resolve();
        }, 300);
      });
    },
    [applyLayout]
  );

  return {
    applyLayout,
    applyLayoutWithTransition,
  };
};

