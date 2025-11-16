import React, { useState } from 'react';
import { GlassPanel } from '../ui/GlassPanel';
import type { CropData } from '../../types';

interface CropPanelProps {
  crop?: CropData;
  onCropChange: (crop: CropData | undefined) => void;
  elementWidth: number;
  elementHeight: number;
}

export const CropPanel: React.FC<CropPanelProps> = ({
  crop,
  onCropChange,
  elementWidth,
  elementHeight,
}) => {
  const [isCropping, setIsCropping] = useState(!!crop);

  const currentCrop = crop || {
    x: 0,
    y: 0,
    width: elementWidth,
    height: elementHeight,
  };

  const handleToggleCrop = () => {
    const newCropping = !isCropping;
    setIsCropping(newCropping);

    if (newCropping) {
      // Enable crop with default values (10% margin)
      const margin = 0.1;
      onCropChange({
        x: elementWidth * margin,
        y: elementHeight * margin,
        width: elementWidth * (1 - 2 * margin),
        height: elementHeight * (1 - 2 * margin),
      });
    } else {
      // Disable crop
      onCropChange(undefined);
    }
  };

  const handleCropChange = (key: keyof CropData, value: number) => {
    if (!isCropping) return;

    const newCrop = {
      ...currentCrop,
      [key]: value,
    };

    // Validate crop boundaries
    if (key === 'x' || key === 'width') {
      newCrop.x = Math.max(0, Math.min(newCrop.x, elementWidth - newCrop.width));
      newCrop.width = Math.max(10, Math.min(newCrop.width, elementWidth - newCrop.x));
    }

    if (key === 'y' || key === 'height') {
      newCrop.y = Math.max(0, Math.min(newCrop.y, elementHeight - newCrop.height));
      newCrop.height = Math.max(10, Math.min(newCrop.height, elementHeight - newCrop.y));
    }

    onCropChange(newCrop);
  };

  const handleReset = () => {
    onCropChange({
      x: 0,
      y: 0,
      width: elementWidth,
      height: elementHeight,
    });
  };

  return (
    <GlassPanel className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Crop</h3>
        <button
          onClick={handleToggleCrop}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full
            transition-colors duration-200 ease-in-out
            ${isCropping ? 'bg-blue-500' : 'bg-gray-300'}
          `}
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full bg-white
              transition-transform duration-200 ease-in-out
              ${isCropping ? 'translate-x-6' : 'translate-x-1'}
            `}
          />
        </button>
      </div>

      {isCropping && (
        <>
          <p className="text-xs text-gray-600">
            Adjust the crop area. The crop is applied non-destructively.
          </p>

          {/* X Position */}
          <div>
            <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
              <span>X Position</span>
              <span className="text-gray-500">{Math.round(currentCrop.x)}px</span>
            </label>
            <input
              type="range"
              min="0"
              max={elementWidth - currentCrop.width}
              step="1"
              value={currentCrop.x}
              onChange={(e) => handleCropChange('x', parseInt(e.target.value))}
              className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Y Position */}
          <div>
            <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
              <span>Y Position</span>
              <span className="text-gray-500">{Math.round(currentCrop.y)}px</span>
            </label>
            <input
              type="range"
              min="0"
              max={elementHeight - currentCrop.height}
              step="1"
              value={currentCrop.y}
              onChange={(e) => handleCropChange('y', parseInt(e.target.value))}
              className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Width */}
          <div>
            <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
              <span>Width</span>
              <span className="text-gray-500">{Math.round(currentCrop.width)}px</span>
            </label>
            <input
              type="range"
              min="10"
              max={elementWidth - currentCrop.x}
              step="1"
              value={currentCrop.width}
              onChange={(e) => handleCropChange('width', parseInt(e.target.value))}
              className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Height */}
          <div>
            <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
              <span>Height</span>
              <span className="text-gray-500">{Math.round(currentCrop.height)}px</span>
            </label>
            <input
              type="range"
              min="10"
              max={elementHeight - currentCrop.y}
              step="1"
              value={currentCrop.height}
              onChange={(e) => handleCropChange('height', parseInt(e.target.value))}
              className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Crop Info */}
          <div className="p-3 bg-white/30 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">Crop Area:</p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono text-gray-700">
              <div>X: {Math.round(currentCrop.x)}</div>
              <div>Y: {Math.round(currentCrop.y)}</div>
              <div>W: {Math.round(currentCrop.width)}</div>
              <div>H: {Math.round(currentCrop.height)}</div>
            </div>
          </div>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            className="
              w-full px-4 py-2
              bg-white/50 hover:bg-white/70
              text-gray-700 text-sm font-medium
              rounded-lg
              transition-all duration-200
            "
          >
            Reset Crop
          </button>
        </>
      )}
    </GlassPanel>
  );
};
