import React, { useState } from 'react';
import { apiClient } from '../../services/api';
import { GlassPanel } from '../ui/GlassPanel';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { useToast } from '../ui/Toast';
import type { Asset } from '../../types/api';
import type { LayoutOption } from '../../types/api';

interface LayoutGeneratorProps {
  assets: Asset[];
  onLayoutSelect: (layout: LayoutOption) => void;
  onClose: () => void;
}

export const LayoutGenerator: React.FC<LayoutGeneratorProps> = ({
  assets,
  onLayoutSelect,
  onClose,
}) => {
  const { showToast } = useToast();
  const [selectedAssets, setSelectedAssets] = useState<Asset[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string | undefined>(undefined);
  const [isGenerating, setIsGenerating] = useState(false);
  const [layouts, setLayouts] = useState<LayoutOption[]>([]);

  const styles = [
    { value: 'polaroid', label: 'Polaroid Grid', description: 'Classic polaroid-style photos' },
    { value: 'collage', label: 'Artistic Collage', description: 'Overlapping images with varied angles' },
    { value: 'filmStrip', label: 'Film Strip', description: 'Horizontal or vertical film strip' },
    { value: 'journaling', label: 'Journaling Layout', description: 'Images with space for text' },
    { value: 'grid', label: 'Grid Layout', description: 'Clean grid arrangement' },
  ];

  const toggleAssetSelection = (asset: Asset) => {
    setSelectedAssets((prev) => {
      const isSelected = prev.some((a) => a.id === asset.id);
      if (isSelected) {
        return prev.filter((a) => a.id !== asset.id);
      } else {
        if (prev.length >= 6) {
          showToast('Maximum 6 images allowed', 'warning');
          return prev;
        }
        return [...prev, asset];
      }
    });
  };

  const handleGenerate = async () => {
    if (selectedAssets.length < 3) {
      showToast('Please select at least 3 images', 'warning');
      return;
    }

    if (selectedAssets.length > 6) {
      showToast('Please select maximum 6 images', 'warning');
      return;
    }

    setIsGenerating(true);
    setLayouts([]);

    try {
      const imageUrls = selectedAssets.map((asset) => asset.s3Url);
      const response = await apiClient.generateLayout({
        imageUrls,
        style: selectedStyle as any,
      });

      setLayouts(response.layouts);
      showToast('Layouts generated successfully!', 'success');
    } catch (err) {
      const errorMessage = apiClient.handleError(err);
      showToast(errorMessage, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLayoutSelect = (layout: LayoutOption) => {
    onLayoutSelect(layout);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <GlassPanel className="w-full max-w-5xl max-h-[90vh] overflow-y-auto m-4">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">AI Layout Generator</h2>
              <p className="text-sm text-gray-600 mt-1">
                Select 3-6 images to generate layout suggestions
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Image Selection */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Select Images ({selectedAssets.length}/6)
            </h3>
            <div className="grid grid-cols-4 gap-3 max-h-64 overflow-y-auto">
              {assets
                .filter((asset) => asset.mimeType.startsWith('image/'))
                .map((asset) => {
                  const isSelected = selectedAssets.some((a) => a.id === asset.id);
                  return (
                    <button
                      key={asset.id}
                      onClick={() => toggleAssetSelection(asset)}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        isSelected
                          ? 'border-blue-500 ring-2 ring-blue-300'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <img
                        src={asset.thumbnailUrl || asset.s3Url}
                        alt={asset.originalFilename}
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                          {selectedAssets.findIndex((a) => a.id === asset.id) + 1}
                        </div>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Style Selection */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Layout Style (Optional)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {styles.map((style) => (
                <button
                  key={style.value}
                  onClick={() =>
                    setSelectedStyle(selectedStyle === style.value ? undefined : style.value)
                  }
                  className={`p-3 rounded-lg border-2 transition-all text-left ${
                    selectedStyle === style.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="font-semibold text-sm text-gray-800">{style.label}</div>
                  <div className="text-xs text-gray-600 mt-1">{style.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <div className="mb-6">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || selectedAssets.length < 3}
              className="w-full"
            >
              {isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <LoadingSpinner size="sm" />
                  Generating Layouts...
                </span>
              ) : (
                'Generate Layouts'
              )}
            </Button>
          </div>

          {/* Generated Layouts */}
          {layouts.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Generated Layouts ({layouts.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {layouts.map((layout) => (
                  <button
                    key={layout.id}
                    onClick={() => handleLayoutSelect(layout)}
                    className="group relative aspect-[4/3] rounded-lg overflow-hidden border-2 border-gray-300 hover:border-blue-500 transition-all hover:scale-105"
                  >
                    {/* Layout Preview */}
                    <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 relative">
                      {layout.elements.map((element, idx) => (
                        <div
                          key={idx}
                          className="absolute bg-white shadow-md"
                          style={{
                            left: `${(element.x! / 800) * 100}%`,
                            top: `${(element.y! / 600) * 100}%`,
                            width: `${(element.width! / 800) * 100}%`,
                            height: `${(element.height! / 600) * 100}%`,
                            transform: `rotate(${element.rotation || 0}deg)`,
                          }}
                        >
                          <img
                            src={
                              (element.properties as any)?.url ||
                              (element as any).imageUrl ||
                              ''
                            }
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white px-4 py-2 rounded-lg shadow-lg">
                        <div className="font-semibold text-gray-800 capitalize">
                          {layout.style}
                        </div>
                        <div className="text-xs text-gray-600">
                          Confidence: {Math.round(layout.confidence * 100)}%
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {isGenerating && (
            <div className="flex flex-col items-center justify-center py-12">
              <LoadingSpinner size="lg" />
              <p className="text-gray-600 mt-4">Analyzing images and generating layouts...</p>
              <p className="text-sm text-gray-500 mt-2">This may take up to 10 seconds</p>
            </div>
          )}
        </div>
      </GlassPanel>
    </div>
  );
};

