import React, { useState, useRef, useEffect } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { PageThumbnail } from './PageThumbnail';
import { GlassPanel } from '../ui/GlassPanel';
import { VirtualPageList } from './VirtualPageList';

const THUMBNAIL_HEIGHT = 150; // Height of each thumbnail including margin
const USE_VIRTUAL_SCROLLING_THRESHOLD = 20; // Use virtual scrolling for >20 pages

export const PageThumbnailSidebar: React.FC = () => {
  const { currentProject, currentPageId, setCurrentPage, reorderPages } = useProjectStore();
  const [draggedPageId, setDraggedPageId] = useState<string | null>(null);
  const [dragOverPageId, setDragOverPageId] = useState<string | null>(null);
  const [containerHeight, setContainerHeight] = useState(600);
  const containerRef = useRef<HTMLDivElement>(null);

  // Measure container height
  useEffect(() => {
    if (containerRef.current) {
      const updateHeight = () => {
        if (containerRef.current) {
          setContainerHeight(containerRef.current.clientHeight);
        }
      };
      
      updateHeight();
      window.addEventListener('resize', updateHeight);
      return () => window.removeEventListener('resize', updateHeight);
    }
  }, []);

  if (!currentProject) {
    return null;
  }
  
  const useVirtualScrolling = currentProject.pages.length > USE_VIRTUAL_SCROLLING_THRESHOLD;

  const handleDragStart = (pageId: string) => (e: React.DragEvent) => {
    setDraggedPageId(pageId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', pageId);
  };

  const handleDragOver = (pageId: string) => (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverPageId(pageId);
  };

  const handleDrop = (targetPageId: string) => (e: React.DragEvent) => {
    e.preventDefault();
    
    if (!draggedPageId || draggedPageId === targetPageId) {
      setDraggedPageId(null);
      setDragOverPageId(null);
      return;
    }

    const pages = [...currentProject.pages];
    const draggedIndex = pages.findIndex(p => p.id === draggedPageId);
    const targetIndex = pages.findIndex(p => p.id === targetPageId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedPageId(null);
      setDragOverPageId(null);
      return;
    }

    // Reorder pages
    const [draggedPage] = pages.splice(draggedIndex, 1);
    pages.splice(targetIndex, 0, draggedPage);

    // Update store with new order
    reorderPages(pages.map(p => p.id));

    setDraggedPageId(null);
    setDragOverPageId(null);
  };

  return (
    <GlassPanel className="h-full p-4">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Pages</h2>
          <p className="text-sm text-gray-600 mt-1">
            {currentProject.pages.length} / 50
          </p>
        </div>

        {/* Page Thumbnails */}
        <div ref={containerRef} className="flex-1 overflow-hidden">
          {useVirtualScrolling ? (
            <VirtualPageList
              pages={currentProject.pages.sort((a, b) => a.order - b.order)}
              itemHeight={THUMBNAIL_HEIGHT}
              containerHeight={containerHeight}
              renderItem={(page, index) => (
                <div
                  className={`
                    transition-all duration-200 mb-3
                    ${dragOverPageId === page.id && draggedPageId !== page.id 
                      ? 'transform translate-y-2' 
                      : ''
                    }
                  `}
                >
                  <PageThumbnail
                    page={page}
                    isSelected={page.id === currentPageId}
                    onClick={() => setCurrentPage(page.id)}
                    onDragStart={handleDragStart(page.id)}
                    onDragOver={handleDragOver(page.id)}
                    onDrop={handleDrop(page.id)}
                    pageNumber={index + 1}
                    isDragging={draggedPageId === page.id}
                  />
                </div>
              )}
            />
          ) : (
            <div className="overflow-y-auto h-full space-y-3">
              {currentProject.pages
                .sort((a, b) => a.order - b.order)
                .map((page, index) => (
                  <div
                    key={page.id}
                    className={`
                      transition-all duration-200
                      ${dragOverPageId === page.id && draggedPageId !== page.id 
                        ? 'transform translate-y-2' 
                        : ''
                      }
                    `}
                  >
                    <PageThumbnail
                      page={page}
                      isSelected={page.id === currentPageId}
                      onClick={() => setCurrentPage(page.id)}
                      onDragStart={handleDragStart(page.id)}
                      onDragOver={handleDragOver(page.id)}
                      onDrop={handleDrop(page.id)}
                      pageNumber={index + 1}
                      isDragging={draggedPageId === page.id}
                    />
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Info Text */}
        <div className="mt-4 text-xs text-gray-500 text-center">
          Drag to reorder pages
        </div>
      </div>
    </GlassPanel>
  );
};
