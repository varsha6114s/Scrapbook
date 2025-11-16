import React from 'react';
import { GlassPanel } from '../ui/GlassPanel';
import type { ImageFilters, FilterType } from '../../types';

interface FilterPanelProps {
  filters: ImageFilters;
  onFilterChange: (filters: Partial<ImageFilters>) => void;
}

const PRESET_FILTERS: { value: FilterType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'vintage', label: 'Vintage' },
  { value: 'blackAndWhite', label: 'B&W' },
  { value: 'sepia', label: 'Sepia' },
  { value: 'vibrant', label: 'Vibrant' },
];

export const FilterPanel: React.FC<FilterPanelProps> = ({ filters, onFilterChange }) => {
  const handleSliderChange = (key: keyof ImageFilters, value: number) => {
    onFilterChange({ [key]: value });
  };

  const handlePresetChange = (preset: FilterType) => {
    onFilterChange({ preset });
  };

  return (
    <GlassPanel className="p-4 space-y-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-3">Filters</h3>

      {/* Preset Filters */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-2">
          Preset Filters
        </label>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_FILTERS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => handlePresetChange(preset.value)}
              className={`
                px-3 py-2 rounded-lg text-xs font-medium
                transition-all duration-200
                ${
                  filters.preset === preset.value
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white/50 text-gray-700 hover:bg-white/70'
                }
              `}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brightness */}
      <div>
        <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
          <span>Brightness</span>
          <span className="text-gray-500">{Math.round(filters.brightness * 100)}%</span>
        </label>
        <input
          type="range"
          min="0"
          max="2"
          step="0.01"
          value={filters.brightness}
          onChange={(e) => handleSliderChange('brightness', parseFloat(e.target.value))}
          className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
        />
      </div>

      {/* Contrast */}
      <div>
        <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
          <span>Contrast</span>
          <span className="text-gray-500">{Math.round(filters.contrast * 100)}%</span>
        </label>
        <input
          type="range"
          min="0"
          max="2"
          step="0.01"
          value={filters.contrast}
          onChange={(e) => handleSliderChange('contrast', parseFloat(e.target.value))}
          className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
        />
      </div>

      {/* Saturation */}
      <div>
        <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
          <span>Saturation</span>
          <span className="text-gray-500">{Math.round(filters.saturation * 100)}%</span>
        </label>
        <input
          type="range"
          min="0"
          max="2"
          step="0.01"
          value={filters.saturation}
          onChange={(e) => handleSliderChange('saturation', parseFloat(e.target.value))}
          className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
        />
      </div>

      {/* Blur */}
      <div>
        <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
          <span>Blur</span>
          <span className="text-gray-500">{filters.blur}px</span>
        </label>
        <input
          type="range"
          min="0"
          max="20"
          step="0.5"
          value={filters.blur}
          onChange={(e) => handleSliderChange('blur', parseFloat(e.target.value))}
          className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
        />
      </div>

      {/* Reset Button */}
      <button
        onClick={() =>
          onFilterChange({
            brightness: 1,
            contrast: 1,
            saturation: 1,
            blur: 0,
            preset: 'none',
          })
        }
        className="
          w-full px-4 py-2 mt-2
          bg-white/50 hover:bg-white/70
          text-gray-700 text-sm font-medium
          rounded-lg
          transition-all duration-200
        "
      >
        Reset Filters
      </button>
    </GlassPanel>
  );
};
