import React from 'react';
import type { DrawingTool } from './DrawingTools';
import { GlassPanel } from '../ui/GlassPanel';
import { Tooltip } from '../ui/Tooltip';

interface DrawingToolbarProps {
  isDrawingMode: boolean;
  currentTool: DrawingTool;
  brushSize: number;
  brushColor: string;
  brushOpacity: number;
  onToggleDrawingMode: () => void;
  onToolChange: (tool: DrawingTool) => void;
  onBrushSizeChange: (size: number) => void;
  onBrushColorChange: (color: string) => void;
  onBrushOpacityChange: (opacity: number) => void;
}

const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
  isDrawingMode,
  currentTool,
  brushSize,
  brushColor,
  brushOpacity,
  onToggleDrawingMode,
  onToolChange,
  onBrushSizeChange,
  onBrushColorChange,
  onBrushOpacityChange,
}) => {
  const tools: { id: DrawingTool; label: string; icon: string }[] = [
    { id: 'brush', label: 'Brush', icon: '🖌️' },
    { id: 'eraser', label: 'Eraser', icon: '🧹' },
    { id: 'line', label: 'Line', icon: '📏' },
    { id: 'rectangle', label: 'Rectangle', icon: '▭' },
    { id: 'circle', label: 'Circle', icon: '○' },
    { id: 'triangle', label: 'Triangle', icon: '△' },
  ];
  
  const presetColors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
  ];
  
  const presetSizes = [2, 5, 10, 20, 40];
  
  return (
    <div className="absolute top-4 left-4 z-10">
      <GlassPanel className="p-3 space-y-3">
        {/* Drawing Mode Toggle */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Drawing Mode</span>
          <button
            onClick={onToggleDrawingMode}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              isDrawingMode ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                isDrawingMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        
        {isDrawingMode && (
          <>
            {/* Tool Selection */}
            <div className="space-y-2">
              <span className="text-xs font-medium text-gray-600">Tool</span>
              <div className="grid grid-cols-3 gap-2">
                {tools.map(tool => (
                  <Tooltip key={tool.id} content={tool.label}>
                    <button
                      onClick={() => onToolChange(tool.id)}
                      className={`p-2 rounded-lg transition-all ${
                        currentTool === tool.id
                          ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500'
                          : 'bg-white/50 hover:bg-white/80 text-gray-700'
                      }`}
                      title={tool.label}
                    >
                      <span className="text-xl">{tool.icon}</span>
                    </button>
                  </Tooltip>
                ))}
              </div>
            </div>
            
            {/* Brush Size */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-600">Size</span>
                <span className="text-xs text-gray-500">{brushSize}px</span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={brushSize}
                onChange={(e) => onBrushSizeChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex gap-1">
                {presetSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => onBrushSizeChange(size)}
                    className={`flex-1 px-2 py-1 text-xs rounded transition-colors ${
                      brushSize === size
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-white/50 hover:bg-white/80 text-gray-600'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Color Picker */}
            {currentTool !== 'eraser' && (
              <div className="space-y-2">
                <span className="text-xs font-medium text-gray-600">Color</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brushColor}
                    onChange={(e) => onBrushColorChange(e.target.value)}
                    className="w-12 h-12 rounded-lg cursor-pointer border-2 border-gray-300"
                  />
                  <div className="flex-1 grid grid-cols-5 gap-1">
                    {presetColors.map(color => (
                      <button
                        key={color}
                        onClick={() => onBrushColorChange(color)}
                        className={`w-8 h-8 rounded-lg transition-all ${
                          brushColor.toLowerCase() === color.toLowerCase()
                            ? 'ring-2 ring-blue-500 ring-offset-2'
                            : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {/* Opacity */}
            {currentTool !== 'eraser' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-600">Opacity</span>
                  <span className="text-xs text-gray-500">{Math.round(brushOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={brushOpacity}
                  onChange={(e) => onBrushOpacityChange(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            )}
            
            {/* Instructions */}
            <div className="pt-2 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                {currentTool === 'line' && 'Hold Shift for straight lines'}
                {currentTool === 'brush' && 'Draw freely on the canvas'}
                {currentTool === 'eraser' && 'Erase drawing strokes'}
                {(currentTool === 'rectangle' || currentTool === 'circle' || currentTool === 'triangle') && 'Click and drag to draw'}
              </p>
            </div>
          </>
        )}
      </GlassPanel>
    </div>
  );
};

export default DrawingToolbar;
