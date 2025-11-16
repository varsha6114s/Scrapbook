import React, { useState, useEffect, useMemo } from 'react';
import { apiClient } from '../../services/api';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useAssetDragToCanvas } from '../../hooks/useAssetDragToCanvas';
import type { Asset } from '../../types/api';

interface AssetLibraryProps {
  onAssetSelect?: (asset: Asset) => void;
  onAssetDelete?: (assetId: string) => void;
  selectedAssetId?: string;
  showActions?: boolean;
}

type SortOption = 'name' | 'date' | 'type' | 'size';
type SortOrder = 'asc' | 'desc';

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getFileType = (mimeType: string): string => {
  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType.startsWith('video/')) return 'Video';
  return 'File';
};

export const AssetLibrary: React.FC<AssetLibraryProps> = ({
  onAssetSelect,
  onAssetDelete,
  selectedAssetId,
  showActions = true,
}) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video'>('all');
  
  const { handleAssetDragStart } = useAssetDragToCanvas();

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.getAssets();
      setAssets(response.assets);
    } catch (err) {
      setError(apiClient.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (assetId: string) => {
    if (!window.confirm('Are you sure you want to delete this asset?')) {
      return;
    }

    try {
      await apiClient.deleteAsset(assetId);
      setAssets((prev) => prev.filter((a) => a.id !== assetId));
      if (onAssetDelete) {
        onAssetDelete(assetId);
      }
    } catch (err) {
      setError(apiClient.handleError(err));
    }
  };

  // Filter and sort assets
  const filteredAndSortedAssets = useMemo(() => {
    let filtered = assets;

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (asset) =>
          asset.filename.toLowerCase().includes(query) ||
          asset.originalFilename.toLowerCase().includes(query)
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter((asset) =>
        asset.mimeType.startsWith(filterType + '/')
      );
    }

    // Sort assets
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'name':
          comparison = a.originalFilename.localeCompare(b.originalFilename);
          break;
        case 'date':
          comparison =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'type':
          comparison = a.mimeType.localeCompare(b.mimeType);
          break;
        case 'size':
          comparison = a.sizeBytes - b.sizeBytes;
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [assets, searchQuery, sortBy, sortOrder, filterType]);

  const toggleSort = (option: SortOption) => {
    if (sortBy === option) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(option);
      setSortOrder('desc');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={loadAssets}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="space-y-3">
        <Input
          type="text"
          placeholder="Search assets..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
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
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          }
          fullWidth
        />

        <div className="flex flex-wrap gap-2">
          {/* Type Filter */}
          <div className="flex gap-1 bg-white/20 backdrop-blur-md rounded-lg p-1">
            {(['all', 'image', 'video'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`
                  px-3 py-1 rounded-md text-sm font-medium
                  transition-all duration-200
                  ${
                    filterType === type
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-white/30'
                  }
                `}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>

          {/* Sort Options */}
          <div className="flex gap-1 bg-white/20 backdrop-blur-md rounded-lg p-1">
            {(['name', 'date', 'type', 'size'] as const).map((option) => (
              <button
                key={option}
                onClick={() => toggleSort(option)}
                className={`
                  px-3 py-1 rounded-md text-sm font-medium
                  transition-all duration-200 flex items-center gap-1
                  ${
                    sortBy === option
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-white/30'
                  }
                `}
              >
                {option.charAt(0).toUpperCase() + option.slice(1)}
                {sortBy === option && (
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      sortOrder === 'desc' ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M5 15l7-7 7 7" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <p className="text-sm text-gray-600">
          {filteredAndSortedAssets.length} asset{filteredAndSortedAssets.length !== 1 ? 's' : ''}
          {searchQuery && ` matching "${searchQuery}"`}
        </p>
      </div>

      {/* Asset Grid */}
      {filteredAndSortedAssets.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-gray-600">
            {searchQuery ? 'No assets found' : 'No assets uploaded yet'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredAndSortedAssets.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              isSelected={selectedAssetId === asset.id}
              onSelect={onAssetSelect}
              onDelete={showActions ? handleDelete : undefined}
              onDragStart={handleAssetDragStart}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface AssetCardProps {
  asset: Asset;
  isSelected: boolean;
  onSelect?: (asset: Asset) => void;
  onDelete?: (assetId: string) => void;
  onDragStart?: (asset: Asset, e: React.DragEvent) => void;
}

const AssetCard: React.FC<AssetCardProps> = ({
  asset,
  isSelected,
  onSelect,
  onDelete,
  onDragStart,
}) => {
  const [showActions, setShowActions] = useState(false);
  const isVideo = asset.mimeType.startsWith('video/');

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart?.(asset, e)}
      className={`
        group relative
        bg-white/40 backdrop-blur-md
        border-2 rounded-lg overflow-hidden
        transition-all duration-200
        hover:scale-105 hover:shadow-lg
        cursor-move
        ${isSelected ? 'border-primary-500 ring-2 ring-primary-500/50' : 'border-white/30'}
      `}
      onClick={() => onSelect?.(asset)}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Thumbnail */}
      <div className="aspect-square bg-gray-100 relative">
        {isVideo ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
            </svg>
          </div>
        ) : (
          <img
            src={asset.thumbnailUrl || asset.s3Url}
            alt={asset.originalFilename}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}

        {/* Actions Overlay */}
        {showActions && onDelete && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(asset.id);
              }}
              className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              title="Delete asset"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="p-2 space-y-1">
        <p className="text-xs font-medium text-gray-800 truncate" title={asset.originalFilename}>
          {asset.originalFilename}
        </p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{getFileType(asset.mimeType)}</span>
          <span>{formatFileSize(asset.sizeBytes)}</span>
        </div>
        {asset.width && asset.height && (
          <p className="text-xs text-gray-500">
            {asset.width} × {asset.height}
          </p>
        )}
        <p className="text-xs text-gray-400">{formatDate(asset.createdAt)}</p>
      </div>
    </div>
  );
};
