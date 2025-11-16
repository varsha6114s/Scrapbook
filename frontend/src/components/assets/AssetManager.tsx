import React, { useState } from 'react';
import { AssetUpload } from './AssetUpload';
import { AssetLibrary } from './AssetLibrary';
import { AssetDetailModal } from './AssetDetailModal';
import { GlassPanel } from '../ui/GlassPanel';
import { useAssetDragToCanvas } from '../../hooks/useAssetDragToCanvas';
import type { Asset } from '../../types/api';

interface AssetManagerProps {
  projectId?: string;
  onAssetAdded?: (asset: Asset) => void;
  showUpload?: boolean;
  showLibrary?: boolean;
}

type ViewMode = 'upload' | 'library';

export const AssetManager: React.FC<AssetManagerProps> = ({
  projectId,
  onAssetAdded,
  showUpload = true,
  showLibrary = true,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('library');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const { addAssetToCanvas } = useAssetDragToCanvas();

  const handleUploadComplete = (assets: Asset[]) => {
    // Refresh library to show new assets
    setRefreshKey((prev) => prev + 1);
    setViewMode('library');

    // Notify parent component
    if (onAssetAdded && assets.length > 0) {
      assets.forEach((asset) => onAssetAdded(asset));
    }
  };

  const handleAssetSelect = (asset: Asset) => {
    setSelectedAsset(asset);
    setDetailModalOpen(true);
  };

  const handleAssetDelete = (assetId: string) => {
    // Refresh library after deletion
    setRefreshKey((prev) => prev + 1);
    if (selectedAsset?.id === assetId) {
      setSelectedAsset(null);
      setDetailModalOpen(false);
    }
  };

  const handleAddToCanvas = (asset: Asset) => {
    addAssetToCanvas(asset);
  };

  return (
    <div className="h-full flex flex-col">
      <GlassPanel className="flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/20">
          <h2 className="text-xl font-semibold text-gray-800">Asset Manager</h2>
          
          {showUpload && showLibrary && (
            <div className="flex gap-1 bg-white/20 backdrop-blur-md rounded-lg p-1">
              <button
                onClick={() => setViewMode('library')}
                className={`
                  px-3 py-1.5 rounded-md text-sm font-medium
                  transition-all duration-200
                  ${
                    viewMode === 'library'
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-white/30'
                  }
                `}
              >
                Library
              </button>
              <button
                onClick={() => setViewMode('upload')}
                className={`
                  px-3 py-1.5 rounded-md text-sm font-medium
                  transition-all duration-200
                  ${
                    viewMode === 'upload'
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-white/30'
                  }
                `}
              >
                Upload
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {viewMode === 'upload' && showUpload && (
            <AssetUpload
              projectId={projectId}
              onUploadComplete={handleUploadComplete}
            />
          )}

          {viewMode === 'library' && showLibrary && (
            <div key={refreshKey}>
              <AssetLibrary
                onAssetSelect={handleAssetSelect}
                onAssetDelete={handleAssetDelete}
                selectedAssetId={selectedAsset?.id}
                showActions={true}
              />
            </div>
          )}
        </div>

        {/* Helper Text */}
        {viewMode === 'library' && (
          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="text-xs text-gray-500 text-center">
              💡 Tip: Click an asset to view details or drag it to the canvas
            </p>
          </div>
        )}
      </GlassPanel>

      {/* Asset Detail Modal */}
      <AssetDetailModal
        asset={selectedAsset}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        onDelete={handleAssetDelete}
        onAddToCanvas={handleAddToCanvas}
      />
    </div>
  );
};

// Draggable Asset Card wrapper for use in library
interface DraggableAssetCardProps {
  asset: Asset;
  children: React.ReactNode;
}

export const DraggableAssetCard: React.FC<DraggableAssetCardProps> = ({
  asset,
  children,
}) => {
  const { handleAssetDragStart } = useAssetDragToCanvas();

  return (
    <div
      draggable
      onDragStart={(e) => handleAssetDragStart(asset, e)}
      className="cursor-move"
    >
      {children}
    </div>
  );
};
