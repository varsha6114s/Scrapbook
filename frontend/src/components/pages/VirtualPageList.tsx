/**
 * Virtual Scrolling for Page Thumbnails
 * Only renders visible thumbnails to improve performance
 */

import React, { useRef, useState, useEffect, useCallback } from 'react';
import type { Page } from '../../types';

interface VirtualPageListProps {
  pages: Page[];
  itemHeight: number;
  containerHeight: number;
  renderItem: (page: Page, index: number) => React.ReactNode;
  overscan?: number;
}

export const VirtualPageList: React.FC<VirtualPageListProps> = ({
  pages,
  itemHeight,
  containerHeight,
  renderItem,
  overscan = 3,
}) => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Calculate visible range
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    pages.length - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );
  
  const visiblePages = pages.slice(startIndex, endIndex + 1);
  const totalHeight = pages.length * itemHeight;
  const offsetY = startIndex * itemHeight;
  
  // Handle scroll
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);
  
  return (
    <div
      ref={containerRef}
      className="overflow-y-auto"
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visiblePages.map((page, idx) => (
            <div key={page.id} style={{ height: itemHeight }}>
              {renderItem(page, startIndex + idx)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
