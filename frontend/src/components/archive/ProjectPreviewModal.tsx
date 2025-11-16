import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { Project, Page } from '../../types';

interface ProjectPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  onOpenProject: () => void;
}

export const ProjectPreviewModal: React.FC<ProjectPreviewModalProps> = ({
  isOpen,
  onClose,
  project,
  onOpenProject,
}) => {
  const [currentPreviewPage, setCurrentPreviewPage] = useState(0);

  // Show first 3 pages
  const previewPages = project.pages.slice(0, 3);

  const handlePrevPage = () => {
    setCurrentPreviewPage((prev) => Math.max(0, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPreviewPage((prev) => Math.min(previewPages.length - 1, prev + 1));
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Simple page renderer - renders a preview of the page
  const renderPagePreview = (page: Page) => {
    return (
      <div
        className="relative w-full aspect-[3/4] rounded-lg overflow-hidden shadow-lg"
        style={{ backgroundColor: page.backgroundColor }}
      >
        {page.backgroundImage && (
          <img
            src={page.backgroundImage}
            alt="Background"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        
        {/* Render elements as simplified previews */}
        {page.elements.map((element) => {
          const style: React.CSSProperties = {
            position: 'absolute',
            left: `${(element.x / page.width) * 100}%`,
            top: `${(element.y / page.height) * 100}%`,
            width: `${(element.width / page.width) * 100}%`,
            height: `${(element.height / page.height) * 100}%`,
            transform: `rotate(${element.rotation}deg)`,
            opacity: element.opacity,
            zIndex: element.zIndex,
          };

          if (element.type === 'image') {
            const imageProps = element.properties as any;
            return (
              <div key={element.id} style={style}>
                <img
                  src={imageProps.url}
                  alt=""
                  className="w-full h-full object-cover rounded"
                />
              </div>
            );
          }

          if (element.type === 'text') {
            const textProps = element.properties as any;
            return (
              <div
                key={element.id}
                style={{
                  ...style,
                  color: textProps.color,
                  fontSize: `${textProps.fontSize}px`,
                  fontFamily: textProps.fontFamily,
                  fontWeight: textProps.fontWeight,
                  textAlign: textProps.align,
                  lineHeight: textProps.lineHeight,
                }}
              >
                {textProps.content}
              </div>
            );
          }

          if (element.type === 'sticker') {
            const stickerProps = element.properties as any;
            return (
              <div key={element.id} style={style}>
                <img
                  src={stickerProps.url}
                  alt=""
                  className="w-full h-full object-contain"
                />
              </div>
            );
          }

          return null;
        })}
      </div>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" title={project.title}>
      <div className="space-y-6">
        {/* Project Metadata */}
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Created: {formatDate(project.createdAt)}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Updated: {formatDate(project.updatedAt)}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>{project.pages.length} pages</span>
          </div>
        </div>

        {/* Tags */}
        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="
                  px-3
                  py-1
                  text-sm
                  font-medium
                  bg-primary-100
                  text-primary-700
                  rounded-full
                "
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Description */}
        {project.description && (
          <p className="text-gray-700">{project.description}</p>
        )}

        {/* Page Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              Preview (First {previewPages.length} pages)
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevPage}
                disabled={currentPreviewPage === 0}
                className="
                  p-2
                  rounded-lg
                  bg-white/40
                  backdrop-blur-md
                  border
                  border-white/30
                  text-gray-700
                  hover:bg-white/60
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                  transition-all
                  duration-200
                "
                aria-label="Previous page"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="text-sm text-gray-600">
                {currentPreviewPage + 1} / {previewPages.length}
              </span>
              <button
                onClick={handleNextPage}
                disabled={currentPreviewPage === previewPages.length - 1}
                className="
                  p-2
                  rounded-lg
                  bg-white/40
                  backdrop-blur-md
                  border
                  border-white/30
                  text-gray-700
                  hover:bg-white/60
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                  transition-all
                  duration-200
                "
                aria-label="Next page"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Current Page Preview */}
          <div className="flex justify-center">
            <div className="w-full max-w-md">
              {renderPagePreview(previewPages[currentPreviewPage])}
            </div>
          </div>

          {/* Page Thumbnails */}
          <div className="flex justify-center gap-2">
            {previewPages.map((page, index) => (
              <button
                key={page.id}
                onClick={() => setCurrentPreviewPage(index)}
                className={`
                  w-16
                  h-20
                  rounded-lg
                  overflow-hidden
                  border-2
                  transition-all
                  duration-200
                  ${
                    index === currentPreviewPage
                      ? 'border-primary-500 shadow-lg'
                      : 'border-white/30 hover:border-primary-300'
                  }
                `}
              >
                <div
                  className="w-full h-full"
                  style={{ backgroundColor: page.backgroundColor }}
                >
                  {/* Simplified thumbnail */}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-white/20">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" onClick={onOpenProject} glow>
            Open Project
          </Button>
        </div>
      </div>
    </Modal>
  );
};
