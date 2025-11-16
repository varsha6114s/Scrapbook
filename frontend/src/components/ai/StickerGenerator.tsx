import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { ProgressBar } from '../ui/ProgressBar';
import { apiClient } from '../../services/api';
import type { GeneratedSticker } from '../../types/api';

interface StickerGeneratorProps {
  onStickerSelect: (sticker: GeneratedSticker) => void;
  onClose: () => void;
}

type ThemeType = 'nature' | 'emoji' | 'doodle' | 'vintage' | 'kawaii' | 'abstract';

const themeDescriptions: Record<ThemeType, { title: string; description: string; icon: string }> = {
  nature: {
    title: 'Nature',
    description: 'Leaves, flowers, animals',
    icon: '🌿',
  },
  emoji: {
    title: 'Emoji',
    description: 'Expressive faces & symbols',
    icon: '😊',
  },
  doodle: {
    title: 'Doodle',
    description: 'Hand-drawn sketches',
    icon: '✏️',
  },
  vintage: {
    title: 'Vintage',
    description: 'Retro & nostalgic',
    icon: '📻',
  },
  kawaii: {
    title: 'Kawaii',
    description: 'Adorable Japanese style',
    icon: '🎀',
  },
  abstract: {
    title: 'Abstract',
    description: 'Geometric & modern',
    icon: '🎨',
  },
};

export const StickerGenerator: React.FC<StickerGeneratorProps> = ({
  onStickerSelect,
  onClose,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<ThemeType>('kawaii');
  const [stickers, setStickers] = useState<GeneratedSticker[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateStickers = async () => {
    setIsGenerating(true);
    setError(null);
    setStickers([]);
    setProgress(0);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 1500);

      const response = await apiClient.generateSticker({
        theme: selectedTheme,
        count: 6,
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (response.stickers && response.stickers.length > 0) {
        setStickers(response.stickers);
      } else {
        setError('No stickers were generated. Please try again.');
      }
    } catch (err) {
      console.error('Error generating stickers:', err);
      setError(apiClient.handleError(err));
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  };

  const handleSelectSticker = (sticker: GeneratedSticker) => {
    onStickerSelect(sticker);
    // Don't close modal - allow selecting multiple stickers
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="AI Sticker Generator"
      size="xl"
    >
      <div className="space-y-6">
        {/* Step 1: Select Theme */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            1. Choose Sticker Theme
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(themeDescriptions) as ThemeType[]).map((theme) => {
              const themeInfo = themeDescriptions[theme];
              return (
                <button
                  key={theme}
                  onClick={() => setSelectedTheme(theme)}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    selectedTheme === theme
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">{themeInfo.icon}</span>
                    <div className="font-medium text-gray-800">
                      {themeInfo.title}
                    </div>
                  </div>
                  <div className="text-xs text-gray-600">
                    {themeInfo.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex justify-center">
          <Button
            onClick={handleGenerateStickers}
            disabled={isGenerating}
            className="px-8"
          >
            {isGenerating ? (
              <span className="flex items-center">
                <span className="mr-2">
                  <LoadingSpinner size="sm" />
                </span>
                Generating Stickers...
              </span>
            ) : (
              <>
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                Generate Stickers
              </>
            )}
          </Button>
        </div>

        {/* Progress Bar */}
        {isGenerating && (
          <div className="space-y-2">
            <ProgressBar progress={progress} />
            <p className="text-xs text-center text-gray-600">
              Creating unique {themeDescriptions[selectedTheme].title.toLowerCase()} stickers...
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Generated Stickers */}
        {stickers.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              2. Select Stickers to Add
            </h3>
            <div className="grid grid-cols-4 gap-4 max-h-96 overflow-y-auto p-2 bg-gray-50 rounded-lg">
              {stickers.map((sticker) => (
                <button
                  key={sticker.id}
                  onClick={() => handleSelectSticker(sticker)}
                  className="relative aspect-square rounded-lg overflow-hidden border-2 border-gray-200 hover:border-blue-400 hover:scale-105 transition-all bg-white group"
                >
                  <img
                    src={sticker.thumbnailUrl || sticker.url}
                    alt="Generated sticker"
                    className="w-full h-full object-contain p-2"
                  />
                  <div className="absolute inset-0 bg-blue-500 bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center">
                    <div className="bg-blue-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-600 mt-3 text-center">
              Click any sticker to add it to your canvas. You can add multiple stickers!
            </p>
          </div>
        )}

        {/* Info Box */}
        {stickers.length === 0 && !isGenerating && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>💡 How it works:</strong> Choose a theme and click "Generate Stickers"
              to create 4-8 unique AI-generated stickers. Generation takes up to 15 seconds.
              Stickers will be added to your library and can be dragged onto your canvas.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
};
