import React from 'react';
import { Stage, Layer } from 'react-konva';
import type { Page } from '../../types';
import { CanvasElement } from '../canvas/CanvasElement';

interface PageThumbnailProps {
  page: Page;
  isSelected: boolean;
  onClick: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  pageNumber: number;
  isDragging?: boolean;
}

export const PageThumbnail: React.FC<PageThumbnailProps> = ({
  page,
  isSelected,
  onClick,
  onDragStart,
  onDragOver,
  onDrop,
  pageNumber,
  isDragging = false,
}) => {
  const thumbnailWidth = 200;
  const thumbnailHeight = (page.height / page.width) * thumbnailWidth;
  const scale = thumbnailWidth / page.width;

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onClick={onClick}
      className={`
        relative
        cursor-pointer
        rounded-lg
        overflow-hidden
        transition-all
        duration-200
        ${isSelected 
          ? 'ring-4 ring-primary-500 shadow-lg shadow-primary-500/50 scale-105' 
          : 'ring-2 ring-white/30 hover:ring-white/50 hover:scale-102'
        }
        ${isDragging ? 'opacity-50' : 'opacity-100'}
        bg-white/10
        backdrop-blur-sm
      `}
    >
      {/* Page Number Badge */}
      <div className="absolute top-2 left-2 z-10 bg-gray-800/80 backdrop-blur-sm text-white text-xs font-semibold px-2 py-1 rounded">
        {pageNumber}
      </div>

      {/* Thumbnail Preview */}
      <div 
        className="relative"
        style={{ 
          width: thumbnailWidth, 
          height: thumbnailHeight,
          backgroundColor: page.backgroundColor 
        }}
      >
        <Stage
          width={thumbnailWidth}
          height={thumbnailHeight}
          scale={{ x: scale, y: scale }}
        >
          <Layer>
            {page.elements
              .sort((a, b) => a.zIndex - b.zIndex)
              .map((element) => (
                <CanvasElement
                  key={element.id}
                  element={element}
                  isSelected={false}
                  onSelect={() => {}}
                  onUpdate={() => {}}
                  isPreview={true}
                />
              ))}
          </Layer>
        </Stage>
      </div>

      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute inset-0 border-4 border-primary-500 pointer-events-none rounded-lg" />
      )}
    </div>
  );
};
