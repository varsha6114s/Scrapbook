import React, { useState } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { GlassPanel } from '../ui/GlassPanel';

export const PageOperations: React.FC = () => {
  const { currentProject, currentPageId, addPage, removePage, duplicatePage } = useProjectStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<string | null>(null);

  if (!currentProject) {
    return null;
  }

  const currentPage = currentProject.pages.find(p => p.id === currentPageId);
  const canAddPage = currentProject.pages.length < 50;
  const canDeletePage = currentProject.pages.length > 1;

  const handleAddPage = () => {
    if (!canAddPage) return;
    
    // Create new page with same dimensions as existing pages
    const firstPage = currentProject.pages[0];
    addPage({
      width: firstPage.width,
      height: firstPage.height,
      backgroundColor: '#ffffff',
    });
  };

  const handleDeleteClick = () => {
    if (!currentPageId || !canDeletePage) return;
    setPageToDelete(currentPageId);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = () => {
    if (pageToDelete) {
      removePage(pageToDelete);
    }
    setShowDeleteConfirm(false);
    setPageToDelete(null);
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setPageToDelete(null);
  };

  const handleDuplicatePage = () => {
    if (!currentPageId) return;
    duplicatePage(currentPageId);
  };

  const pageNumber = currentPage 
    ? currentProject.pages.findIndex(p => p.id === currentPageId) + 1 
    : 0;

  return (
    <>
      <GlassPanel className="p-4">
        <div className="space-y-3">
          {/* Page Info */}
          <div className="text-center mb-4">
            <h3 className="text-sm font-semibold text-gray-700">
              Page {pageNumber} of {currentProject.pages.length}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {currentProject.pages.length} / 50 pages
            </p>
          </div>

          {/* Add Page Button */}
          <Button
            onClick={handleAddPage}
            disabled={!canAddPage}
            variant="primary"
            size="md"
            glow
            className="w-full"
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            Add Page
          </Button>

          {/* Duplicate Page Button */}
          <Button
            onClick={handleDuplicatePage}
            disabled={!currentPageId}
            variant="secondary"
            size="md"
            className="w-full"
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            }
          >
            Duplicate Page
          </Button>

          {/* Delete Page Button */}
          <Button
            onClick={handleDeleteClick}
            disabled={!canDeletePage || !currentPageId}
            variant="danger"
            size="md"
            className="w-full"
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            }
          >
            Delete Page
          </Button>

          {/* Info Text */}
          {!canAddPage && (
            <p className="text-xs text-red-500 text-center mt-2">
              Maximum 50 pages reached
            </p>
          )}
          {!canDeletePage && (
            <p className="text-xs text-gray-500 text-center mt-2">
              Cannot delete the last page
            </p>
          )}
        </div>
      </GlassPanel>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={handleDeleteCancel}
        title="Delete Page"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            Are you sure you want to delete page {pageNumber}? This action cannot be undone.
          </p>
          
          <div className="flex gap-3 justify-end">
            <Button
              onClick={handleDeleteCancel}
              variant="ghost"
              size="md"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              variant="danger"
              size="md"
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
