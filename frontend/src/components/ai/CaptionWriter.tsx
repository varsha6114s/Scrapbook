import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { apiClient } from '../../services/api';
import type { Asset } from '../../types/api';

interface CaptionWriterProps {
  assets: Asset[];
  onCaptionSelect: (caption: string) => void;
  onClose: () => void;
}

type ToneType = 'cute' | 'aesthetic' | 'cinematic' | 'vintage' | 'poetic' | 'casual';

const toneDescriptions: Record<ToneType, string> = {
  cute: 'Playful and adorable',
  aesthetic: 'Artsy and dreamy',
  cinematic: 'Dramatic storytelling',
  vintage: 'Nostalgic and classic',
  poetic: 'Lyrical and beautiful',
  casual: 'Friendly and relaxed',
};

export const CaptionWriter: React.FC<CaptionWriterProps> = ({
  assets,
  onCaptionSelect,
  onClose,
}) => {
  const [selectedImage, setSelectedImage] = useState<Asset | null>(null);
  const [selectedTone, setSelectedTone] = useState<ToneType>('aesthetic');
  const [captions, setCaptions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateCaptions = async () => {
    if (!selectedImage) {
      setError('Please select an image first');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setCaptions([]);

    try {
      const response = await apiClient.generateCaption({
        imageUrl: selectedImage.s3Url,
        tone: selectedTone,
      });

      if (response.captions && response.captions.length > 0) {
        setCaptions(response.captions);
      } else {
        setError('No captions were generated. Please try again.');
      }
    } catch (err) {
      console.error('Error generating captions:', err);
      setError(apiClient.handleError(err));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectCaption = (caption: string) => {
    onCaptionSelect(caption);
    onClose();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="AI Caption Writer"
      size="xl"
    >
      <div className="space-y-6">
        {/* Step 1: Select Image */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            1. Select an Image
          </h3>
          <div className="grid grid-cols-4 gap-3 max-h-64 overflow-y-auto p-2 bg-gray-50 rounded-lg">
            {assets.length === 0 ? (
              <div className="col-span-4 text-center py-8 text-gray-500">
                No images available. Upload some images first.
              </div>
            ) : (
              assets.map((asset) => (
                <button
                  key={asset.id}
                  onClick={() => setSelectedImage(asset)}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                    selectedImage?.id === asset.id
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <img
                    src={asset.thumbnailUrl || asset.s3Url}
                    alt={asset.originalFilename}
                    className="w-full h-full object-cover"
                  />
                  {selectedImage?.id === asset.id && (
                    <div className="absolute inset-0 bg-blue-500 bg-opacity-20 flex items-center justify-center">
                      <svg
                        className="w-8 h-8 text-blue-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Step 2: Select Tone */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            2. Choose Caption Tone
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(toneDescriptions) as ToneType[]).map((tone) => (
              <button
                key={tone}
                onClick={() => setSelectedTone(tone)}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  selectedTone === tone
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300 bg-white'
                }`}
              >
                <div className="font-medium text-gray-800 capitalize">
                  {tone}
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  {toneDescriptions[tone]}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex justify-center">
          <Button
            onClick={handleGenerateCaptions}
            disabled={!selectedImage || isGenerating}
            className="px-8"
          >
            {isGenerating ? (
              <span className="flex items-center">
                <span className="mr-2">
                  <LoadingSpinner size="sm" />
                </span>
                Generating Captions...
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
                Generate Captions
              </>
            )}
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Generated Captions */}
        {captions.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              3. Select a Caption
            </h3>
            <div className="space-y-2">
              {captions.map((caption, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectCaption(caption)}
                  className="w-full p-4 text-left rounded-lg border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <p className="text-gray-800 flex-1 pr-4">{caption}</p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {caption.length} chars
                      </span>
                      <svg
                        className="w-5 h-5 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Info Box */}
        {captions.length === 0 && !isGenerating && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>💡 How it works:</strong> Select an image and choose a tone,
              then click "Generate Captions" to get 3-5 AI-generated caption options.
              Each caption will be between 20-200 characters.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
};
