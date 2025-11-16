import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { Asset } from '../../types/api';

interface AssetDetailModalProps {
  asset: Asset | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (assetId: string) => void;
  onAddToCanvas?: (asset: Asset) => void;
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getFileType = (mimeType: string): string => {
  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType.startsWith('video/')) return 'Video';
  return 'File';
};

export const AssetDetailModal: React.FC<AssetDetailModalProps> = ({
  asset,
  isOpen,
  onClose,
  onDelete,
  onAddToCanvas,
}) => {
  if (!asset) return null;

  const isVideo = asset.mimeType.startsWith('video/');
  const isImage = asset.mimeType.startsWith('image/');

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this asset? This action cannot be undone.')) {
      onDelete?.(asset.id);
      onClose();
    }
  };

  const handleAddToCanvas = () => {
    onAddToCanvas?.(asset);
    onClose();
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = asset.s3Url;
    link.download = asset.originalFilename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(asset.s3Url);
      alert('URL copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy URL:', err);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" title="Asset Details">
      <div className="space-y-6">
        {/* Preview */}
        <div className="bg-gray-100 rounded-lg overflow-hidden">
          {isImage && (
            <img
              src={asset.s3Url}
              alt={asset.originalFilename}
              className="w-full h-auto max-h-96 object-contain"
            />
          )}
          {isVideo && (
            <video
              src={asset.s3Url}
              controls
              className="w-full h-auto max-h-96"
            >
              Your browser does not support the video tag.
            </video>
          )}
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Filename
            </label>
            <p className="text-sm text-gray-800 break-all">{asset.originalFilename}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Type
            </label>
            <p className="text-sm text-gray-800">{getFileType(asset.mimeType)}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Size
            </label>
            <p className="text-sm text-gray-800">{formatFileSize(asset.sizeBytes)}</p>
          </div>

          {asset.width && asset.height && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Dimensions
              </label>
              <p className="text-sm text-gray-800">
                {asset.width} × {asset.height} px
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Uploaded
            </label>
            <p className="text-sm text-gray-800">{formatDate(asset.createdAt)}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              MIME Type
            </label>
            <p className="text-sm text-gray-800">{asset.mimeType}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
          {onAddToCanvas && (
            <Button onClick={handleAddToCanvas} variant="primary" glow>
              Add to Canvas
            </Button>
          )}
          <Button onClick={handleDownload} variant="secondary">
            Download
          </Button>
          <Button onClick={handleCopyUrl} variant="secondary">
            Copy URL
          </Button>
          {onDelete && (
            <Button onClick={handleDelete} variant="danger" className="ml-auto">
              Delete
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
