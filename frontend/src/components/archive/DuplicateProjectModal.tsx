import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface DuplicateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectTitle: string;
  onConfirm: () => void;
  loading?: boolean;
}

export const DuplicateProjectModal: React.FC<DuplicateProjectModalProps> = ({
  isOpen,
  onClose,
  projectTitle,
  onConfirm,
  loading = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Duplicate Project" size="sm">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-primary-600"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Duplicate this project?
            </h3>
            <p className="text-gray-600">
              This will create a copy of <strong>"{projectTitle}"</strong> with all pages and elements.
              The duplicate will be named "{projectTitle} (Copy)".
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-white/20">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={onConfirm}
            loading={loading}
            glow
          >
            Duplicate
          </Button>
        </div>
      </div>
    </Modal>
  );
};
