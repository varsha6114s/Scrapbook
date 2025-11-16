import React, { useState } from 'react';
import { GlassPanel } from '../ui/GlassPanel';
import type { ShadowEffect } from '../../types';

interface ShadowPanelProps {
  shadow?: ShadowEffect;
  onShadowChange: (shadow: ShadowEffect | null) => void;
}

const DEFAULT_SHADOW: ShadowEffect = {
  offsetX: 5,
  offsetY: 5,
  blur: 10,
  color: '#000000',
};

export const ShadowPanel: React.FC<ShadowPanelProps> = ({ shadow, onShadowChange }) => {
  const [enabled, setEnabled] = useState(!!shadow);
  const currentShadow = shadow || DEFAULT_SHADOW;

  const handleToggle = () => {
    const newEnabled = !enabled;
    setEnabled(newEnabled);
    onShadowChange(newEnabled ? DEFAULT_SHADOW : null);
  };

  const handleChange = (key: keyof ShadowEffect, value: number | string) => {
    if (!enabled) return;
    onShadowChange({
      ...currentShadow,
      [key]: value,
    });
  };

  return (
    <GlassPanel className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Shadow</h3>
        <button
          onClick={handleToggle}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full
            transition-colors duration-200 ease-in-out
            ${enabled ? 'bg-blue-500' : 'bg-gray-300'}
          `}
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full bg-white
              transition-transform duration-200 ease-in-out
              ${enabled ? 'translate-x-6' : 'translate-x-1'}
            `}
          />
        </button>
      </div>

      {enabled && (
        <>
          {/* Offset X */}
          <div>
            <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
              <span>Horizontal Offset</span>
              <span className="text-gray-500">{currentShadow.offsetX}px</span>
            </label>
            <input
              type="range"
              min="-50"
              max="50"
              step="1"
              value={currentShadow.offsetX}
              onChange={(e) => handleChange('offsetX', parseInt(e.target.value))}
              className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Offset Y */}
          <div>
            <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
              <span>Vertical Offset</span>
              <span className="text-gray-500">{currentShadow.offsetY}px</span>
            </label>
            <input
              type="range"
              min="-50"
              max="50"
              step="1"
              value={currentShadow.offsetY}
              onChange={(e) => handleChange('offsetY', parseInt(e.target.value))}
              className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Blur Radius */}
          <div>
            <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
              <span>Blur Radius</span>
              <span className="text-gray-500">{currentShadow.blur}px</span>
            </label>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={currentShadow.blur}
              onChange={(e) => handleChange('blur', parseInt(e.target.value))}
              className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Color */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Shadow Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={currentShadow.color}
                onChange={(e) => handleChange('color', e.target.value)}
                className="w-12 h-10 rounded-lg cursor-pointer border-2 border-white/50"
              />
              <input
                type="text"
                value={currentShadow.color}
                onChange={(e) => handleChange('color', e.target.value)}
                className="flex-1 px-3 py-2 bg-white/50 rounded-lg text-xs font-mono text-gray-700 border border-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="#000000"
              />
            </div>
          </div>

          {/* Preview */}
          <div className="mt-4 p-4 bg-white/30 rounded-lg">
            <p className="text-xs text-gray-600 mb-2">Preview:</p>
            <div
              className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-400 to-purple-400 rounded-lg"
              style={{
                boxShadow: `${currentShadow.offsetX}px ${currentShadow.offsetY}px ${currentShadow.blur}px ${currentShadow.color}`,
              }}
            />
          </div>
        </>
      )}
    </GlassPanel>
  );
};
