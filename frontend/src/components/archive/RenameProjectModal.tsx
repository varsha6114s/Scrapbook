import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface RenameProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTitle: string;
  onRename: (newTitle: string) => void;
  loading?: boolean;
}

export const RenameProjectModal: React.FC<RenameProjectModalProps> = ({
  isOpen,
  onClose,
  currentTitle,
  onRename,
  loading = false,
}) => {
  const [title, setTitle] = useState(currentTitle);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle(currentTitle);
      setError('');
    }
  }, [isOpen, currentTitle]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedTitle = title.trim();
    
    if (!trimmedTitle) {
      setError('Title cannot be empty');
      return;
    }
    
    if (trimmedTitle.length > 100) {
      setError('Title must be less than 100 characters');
      return;
    }
    
    onRename(trimmedTitle);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Rename Project" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Project Title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError('');
          }}
          error={error}
          placeholder="Enter project title"
          autoFocus
          fullWidth
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={!title.trim() || title.trim() === currentTitle}
          >
            Rename
          </Button>
        </div>
      </form>
    </Modal>
  );
};
