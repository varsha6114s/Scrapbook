import React, { useState } from 'react';
import { GlassPanel } from '../ui/GlassPanel';
import { Button } from '../ui/Button';
import { LayoutGenerator } from './LayoutGenerator';
import { CaptionWriter } from './CaptionWriter';
import { StickerGenerator } from './StickerGenerator';
import { SuggestionsPanel } from './SuggestionsPanel';
import { useLayoutApplication } from '../../hooks/useLayoutApplication';
import { useToast } from '../ui/Toast';
import { useProjectStore } from '../../stores/projectStore';
import type { Asset, LayoutOption, GeneratedSticker } from '../../types/api';

interface AIPanelProps {
  assets: Asset[];
}

export const AIPanel: React.FC<AIPanelProps> = ({ assets }) => {
  const [showLayoutGenerator, setShowLayoutGenerator] = useState(false);
  const [showCaptionWriter, setShowCaptionWriter] = useState(false);
  const [showStickerGenerator, setShowStickerGenerator] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { applyLayoutWithTransition } = useLayoutApplication();
  const { showToast } = useToast();
  const { addElement, currentPageId } = useProjectStore();

  const handleLayoutSelect = async (layout: LayoutOption) => {
    try {
      await applyLayoutWithTransition(layout);
      showToast('Layout applied successfully!', 'success');
    } catch (error) {
      showToast('Failed to apply layout', 'error');
      console.error('Error applying layout:', error);
    }
  };

  const handleCaptionSelect = (caption: string) => {
    if (!currentPageId) {
      showToast('No page selected', 'error');
      return;
    }

    try {
      // Create a text element with the caption
      const textElement = {
        id: `text-${Date.now()}`,
        type: 'text' as const,
        x: 300,
        y: 400,
        width: 400,
        height: 100,
        rotation: 0,
        zIndex: 100,
        opacity: 1,
        locked: false,
        properties: {
          content: caption,
          fontFamily: 'Arial',
          fontSize: 24,
          fontWeight: 'normal' as const,
          color: '#333333',
          align: 'center' as const,
          lineHeight: 1.4,
        },
      };

      addElement(currentPageId, textElement);
      showToast('Caption added to canvas!', 'success');
    } catch (error) {
      showToast('Failed to add caption', 'error');
      console.error('Error adding caption:', error);
    }
  };

  const handleStickerSelect = (sticker: GeneratedSticker) => {
    if (!currentPageId) {
      showToast('No page selected', 'error');
      return;
    }

    try {
      // Create a sticker element (image type)
      const stickerElement = {
        id: `sticker-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: 'sticker' as const,
        x: 300,
        y: 200,
        width: Math.min(sticker.width, 200),
        height: Math.min(sticker.height, 200),
        rotation: 0,
        zIndex: 100,
        opacity: 1,
        locked: false,
        properties: {
          assetId: sticker.id,
          url: sticker.url,
          filters: {
            brightness: 100,
            contrast: 100,
            saturation: 100,
            blur: 0,
          },
        },
      };

      addElement(currentPageId, stickerElement);
      showToast('Sticker added to canvas!', 'success');
    } catch (error) {
      showToast('Failed to add sticker', 'error');
      console.error('Error adding sticker:', error);
    }
  };

  return (
    <>
      <GlassPanel className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">AI Tools</h3>

        <div className="space-y-3">
          {/* Layout Generator */}
          <Button
            onClick={() => setShowLayoutGenerator(true)}
            variant="secondary"
            className="w-full justify-start"
          >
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
                d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z"
              />
            </svg>
            Generate Layout
          </Button>

          {/* Caption Writer */}
          <Button
            onClick={() => setShowCaptionWriter(true)}
            variant="secondary"
            className="w-full justify-start"
          >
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
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
              />
            </svg>
            Write Caption
          </Button>

          {/* Sticker Generator */}
          <Button
            onClick={() => setShowStickerGenerator(true)}
            variant="secondary"
            className="w-full justify-start"
          >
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
                d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Generate Stickers
          </Button>

          {/* Smart Suggestions */}
          <Button
            onClick={() => setShowSuggestions(!showSuggestions)}
            variant="secondary"
            className="w-full justify-start"
          >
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
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
            {showSuggestions ? 'Hide' : 'Show'} Smart Suggestions
          </Button>
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-xs text-blue-800">
            <strong>💡 Tip:</strong> AI features use advanced models to help you create beautiful
            layouts automatically.
          </p>
        </div>
      </GlassPanel>

      {/* Layout Generator Modal */}
      {showLayoutGenerator && (
        <LayoutGenerator
          assets={assets}
          onLayoutSelect={handleLayoutSelect}
          onClose={() => setShowLayoutGenerator(false)}
        />
      )}

      {/* Caption Writer Modal */}
      {showCaptionWriter && (
        <CaptionWriter
          assets={assets}
          onCaptionSelect={handleCaptionSelect}
          onClose={() => setShowCaptionWriter(false)}
        />
      )}

      {/* Sticker Generator Modal */}
      {showStickerGenerator && (
        <StickerGenerator
          onStickerSelect={handleStickerSelect}
          onClose={() => setShowStickerGenerator(false)}
        />
      )}

      {/* Smart Suggestions Panel */}
      {showSuggestions && <SuggestionsPanel />}
    </>
  );
};

