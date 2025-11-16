import React from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { isImageElement, isStickerElement, isTextElement } from '../../types';
import type { ImageFilters, ShadowEffect } from '../../types';
import { FilterPanel } from './FilterPanel';
import { ShadowPanel } from './ShadowPanel';
import { CropPanel } from './CropPanel';
import AnimationControls from './AnimationControls';
import { GlassPanel } from '../ui/GlassPanel';

export const StyleEditor: React.FC = () => {
  const { currentProject, currentPageId, selectedElements, updateElement, updatePage } = useProjectStore();

  // Show page background controls when no element is selected
  if (!currentProject || !currentPageId) {
    return (
      <GlassPanel className="p-6 text-center">
        <p className="text-sm text-gray-500">No project loaded</p>
      </GlassPanel>
    );
  }

  const currentPage = currentProject.pages.find((p) => p.id === currentPageId);
  if (!currentPage) return null;

  // Show page background controls when no element is selected
  if (selectedElements.length === 0) {
    return (
      <div className="space-y-4 p-4">
        <GlassPanel className="p-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Page Settings</h2>
          <p className="text-xs text-gray-600">Customize the page background</p>
        </GlassPanel>

        {/* Page Background Color */}
        <GlassPanel className="p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Background Color</h3>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={currentPage.backgroundColor}
              onChange={(e) => updatePage(currentPageId, { backgroundColor: e.target.value })}
              className="w-12 h-10 rounded-lg cursor-pointer border-2 border-white/30"
            />
            <input
              type="text"
              value={currentPage.backgroundColor}
              onChange={(e) => updatePage(currentPageId, { backgroundColor: e.target.value })}
              className="flex-1 px-3 py-2 bg-white/40 border border-white/30 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-400"
              placeholder="#ffffff"
            />
          </div>
        </GlassPanel>

        {/* Background Image */}
        <GlassPanel className="p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Background Image</h3>
          <div className="space-y-3">
            {currentPage.backgroundImage && (
              <div className="relative">
                <img
                  src={currentPage.backgroundImage}
                  alt="Background"
                  className="w-full h-32 object-cover rounded-lg"
                />
                <button
                  onClick={() => updatePage(currentPageId, { backgroundImage: undefined })}
                  className="absolute top-2 right-2 px-2 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg transition-all duration-200"
                >
                  Remove
                </button>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  // Create a local URL for the image
                  const imageUrl = URL.createObjectURL(file);
                  updatePage(currentPageId, { backgroundImage: imageUrl });
                }
              }}
              className="w-full px-3 py-2 bg-white/40 border border-white/30 rounded-lg text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-500 file:text-white hover:file:bg-primary-600 cursor-pointer"
            />
            <p className="text-xs text-gray-500">Upload an image to use as page background</p>
          </div>
        </GlassPanel>

        {/* Background Pattern */}
        <GlassPanel className="p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Background Pattern</h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => updatePage(currentPageId, { backgroundColor: '#ffffff' })}
              className="px-3 py-2 bg-white border-2 border-gray-300 rounded-lg text-xs font-medium hover:border-primary-500 transition-all duration-200"
            >
              None
            </button>
            <button
              onClick={() => {
                // Dots pattern using CSS
                const pattern = `data:image/svg+xml,%3Csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1' fill='%23ddd'/%3E%3C/svg%3E`;
                updatePage(currentPageId, { backgroundImage: pattern });
              }}
              className="px-3 py-2 bg-white border-2 border-gray-300 rounded-lg text-xs font-medium hover:border-primary-500 transition-all duration-200"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1' fill='%23ddd'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'repeat',
              }}
            >
              Dots
            </button>
            <button
              onClick={() => {
                // Grid pattern
                const pattern = `data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 0h40M0 0v40' stroke='%23ddd' stroke-width='1'/%3E%3C/svg%3E`;
                updatePage(currentPageId, { backgroundImage: pattern });
              }}
              className="px-3 py-2 bg-white border-2 border-gray-300 rounded-lg text-xs font-medium hover:border-primary-500 transition-all duration-200"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 0h40M0 0v40' stroke='%23ddd' stroke-width='1'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'repeat',
              }}
            >
              Grid
            </button>
            <button
              onClick={() => {
                // Diagonal lines pattern
                const pattern = `data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 40L40 0' stroke='%23ddd' stroke-width='1'/%3E%3C/svg%3E`;
                updatePage(currentPageId, { backgroundImage: pattern });
              }}
              className="px-3 py-2 bg-white border-2 border-gray-300 rounded-lg text-xs font-medium hover:border-primary-500 transition-all duration-200"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 40L40 0' stroke='%23ddd' stroke-width='1'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'repeat',
              }}
            >
              Lines
            </button>
          </div>
        </GlassPanel>

        {/* Gradient Background */}
        <GlassPanel className="p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Gradient Background</h3>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  updatePage(currentPageId, {
                    backgroundColor: '#ffffff',
                    backgroundImage: undefined,
                  });
                }}
                className="px-3 py-2 bg-white border-2 border-gray-300 rounded-lg text-xs font-medium hover:border-primary-500 transition-all duration-200"
              >
                None
              </button>
              <button
                onClick={() => {
                  // Note: Konva doesn't support CSS gradients directly, so we'd need to use a gradient image
                  // For now, we'll use a simple two-color approach
                  updatePage(currentPageId, { backgroundColor: '#e0f2fe' });
                }}
                className="px-3 py-2 rounded-lg text-xs font-medium hover:border-primary-500 transition-all duration-200 border-2 border-gray-300"
                style={{
                  background: 'linear-gradient(to bottom, #e0f2fe, #ffffff)',
                }}
              >
                Sky Blue
              </button>
              <button
                onClick={() => {
                  updatePage(currentPageId, { backgroundColor: '#fce7f3' });
                }}
                className="px-3 py-2 rounded-lg text-xs font-medium hover:border-primary-500 transition-all duration-200 border-2 border-gray-300"
                style={{
                  background: 'linear-gradient(to bottom, #fce7f3, #ffffff)',
                }}
              >
                Pink
              </button>
              <button
                onClick={() => {
                  updatePage(currentPageId, { backgroundColor: '#fef3c7' });
                }}
                className="px-3 py-2 rounded-lg text-xs font-medium hover:border-primary-500 transition-all duration-200 border-2 border-gray-300"
                style={{
                  background: 'linear-gradient(to bottom, #fef3c7, #ffffff)',
                }}
              >
                Warm
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Note: Gradients are approximated with solid colors in the canvas
            </p>
          </div>
        </GlassPanel>
      </div>
    );
  }

  // Show element style controls when an element is selected
  if (selectedElements.length !== 1) {
    return (
      <GlassPanel className="p-6 text-center">
        <p className="text-sm text-gray-500">Select a single element to edit</p>
      </GlassPanel>
    );
  }

  const element = currentPage.elements.find((el) => el.id === selectedElements[0]);
  if (!element) return null;

  const isImageOrSticker = isImageElement(element) || isStickerElement(element);

  const handleFilterChange = (filters: Partial<ImageFilters>) => {
    if (isImageElement(element)) {
      updateElement(currentPageId, element.id, {
        properties: {
          ...element.properties,
          filters: {
            ...element.properties.filters,
            ...filters,
          },
        },
      });
    }
  };

  const handleShadowChange = (shadow: ShadowEffect | null) => {
    if (isImageElement(element) || isStickerElement(element)) {
      updateElement(currentPageId, element.id, {
        properties: {
          ...element.properties,
          shadow: shadow || undefined,
        },
      });
    }
  };

  const handleCropChange = (crop: any) => {
    if (isImageElement(element)) {
      updateElement(currentPageId, element.id, {
        properties: {
          ...element.properties,
          crop,
        },
      });
    }
  };

  return (
    <div className="space-y-4 p-4">
      <GlassPanel className="p-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Style Editor</h2>
        <p className="text-xs text-gray-600">
          {element.type.charAt(0).toUpperCase() + element.type.slice(1)} Element
        </p>
      </GlassPanel>

      {/* Filters - Only for images */}
      {isImageElement(element) && (
        <FilterPanel
          filters={element.properties.filters}
          onFilterChange={handleFilterChange}
        />
      )}

      {/* Shadow - For images and stickers */}
      {isImageOrSticker && (
        <ShadowPanel
          shadow={
            isImageElement(element) || isStickerElement(element)
              ? element.properties.shadow
              : undefined
          }
          onShadowChange={handleShadowChange}
        />
      )}

      {/* Crop - Only for images */}
      {isImageElement(element) && (
        <CropPanel
          crop={element.properties.crop}
          onCropChange={handleCropChange}
          elementWidth={element.width}
          elementHeight={element.height}
        />
      )}

      {/* Opacity Control */}
      <GlassPanel className="p-4">
        <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
          <span>Opacity</span>
          <span className="text-gray-500">{Math.round(element.opacity * 100)}%</span>
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={element.opacity}
          onChange={(e) =>
            updateElement(currentPageId, element.id, {
              opacity: parseFloat(e.target.value),
            })
          }
          className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
        />
      </GlassPanel>

      {/* Z-Index Controls */}
      <GlassPanel className="p-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Layer Order</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => updateElement(currentPageId, element.id, { zIndex: element.zIndex + 1 })}
            className="px-3 py-2 bg-white/50 hover:bg-white/70 text-gray-700 text-xs font-medium rounded-lg transition-all duration-200"
          >
            Bring Forward
          </button>
          <button
            onClick={() => updateElement(currentPageId, element.id, { zIndex: Math.max(0, element.zIndex - 1) })}
            className="px-3 py-2 bg-white/50 hover:bg-white/70 text-gray-700 text-xs font-medium rounded-lg transition-all duration-200"
          >
            Send Backward
          </button>
        </div>
      </GlassPanel>

      {/* Background Color */}
      <GlassPanel className="p-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Background</h3>
        <div className="space-y-2">
          <label className="text-xs font-medium text-gray-700">Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={element.background?.color || '#ffffff'}
              onChange={(e) =>
                updateElement(currentPageId, element.id, {
                  background: { color: e.target.value },
                })
              }
              className="w-12 h-10 rounded-lg cursor-pointer border-2 border-white/30"
            />
            <input
              type="text"
              value={element.background?.color || '#ffffff'}
              onChange={(e) =>
                updateElement(currentPageId, element.id, {
                  background: { color: e.target.value },
                })
              }
              className="flex-1 px-3 py-2 bg-white/40 border border-white/30 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-400"
              placeholder="#ffffff"
            />
            {element.background?.color && (
              <button
                onClick={() =>
                  updateElement(currentPageId, element.id, {
                    background: undefined,
                  })
                }
                className="px-2 py-2 bg-white/50 hover:bg-white/70 text-gray-700 text-xs rounded-lg transition-all duration-200"
                title="Remove background"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </GlassPanel>

      {/* Border Controls */}
      <GlassPanel className="p-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Border</h3>
        <div className="space-y-3">
          {/* Border Width */}
          <div>
            <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
              <span>Width</span>
              <span className="text-gray-500">{element.border?.width || 0}px</span>
            </label>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={element.border?.width || 0}
              onChange={(e) =>
                updateElement(currentPageId, element.id, {
                  border: {
                    width: parseInt(e.target.value),
                    color: element.border?.color || '#000000',
                    style: element.border?.style || 'solid',
                  },
                })
              }
              className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Border Color */}
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={element.border?.color || '#000000'}
                onChange={(e) =>
                  updateElement(currentPageId, element.id, {
                    border: {
                      width: element.border?.width || 1,
                      color: e.target.value,
                      style: element.border?.style || 'solid',
                    },
                  })
                }
                className="w-12 h-10 rounded-lg cursor-pointer border-2 border-white/30"
              />
              <input
                type="text"
                value={element.border?.color || '#000000'}
                onChange={(e) =>
                  updateElement(currentPageId, element.id, {
                    border: {
                      width: element.border?.width || 1,
                      color: e.target.value,
                      style: element.border?.style || 'solid',
                    },
                  })
                }
                className="flex-1 px-3 py-2 bg-white/40 border border-white/30 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="#000000"
              />
            </div>
          </div>

          {/* Border Style */}
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Style</label>
            <div className="grid grid-cols-4 gap-2">
              {(['solid', 'dashed', 'dotted', 'none'] as const).map((style) => (
                <button
                  key={style}
                  onClick={() =>
                    updateElement(currentPageId, element.id, {
                      border: {
                        width: element.border?.width || 1,
                        color: element.border?.color || '#000000',
                        style,
                      },
                    })
                  }
                  className={`px-2 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
                    (element.border?.style || 'none') === style
                      ? 'bg-primary-500 text-white'
                      : 'bg-white/50 hover:bg-white/70 text-gray-700'
                  }`}
                >
                  {style.charAt(0).toUpperCase() + style.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </GlassPanel>

      {/* Text Styling Controls - Only for text elements */}
      {isTextElement(element) && (
        <>
          <GlassPanel className="p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Text Style</h3>
            <div className="space-y-3">
              {/* Font Family */}
              <div>
                <label className="text-xs font-medium text-gray-700 mb-2 block">Font Family</label>
                <select
                  value={element.properties.fontFamily}
                  onChange={(e) =>
                    updateElement(currentPageId, element.id, {
                      properties: {
                        ...element.properties,
                        fontFamily: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-white/40 border border-white/30 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-400"
                >
                  <option value="Arial">Arial</option>
                  <option value="Helvetica">Helvetica</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Courier New">Courier New</option>
                  <option value="Verdana">Verdana</option>
                  <option value="Comic Sans MS">Comic Sans MS</option>
                  <option value="Impact">Impact</option>
                  <option value="Trebuchet MS">Trebuchet MS</option>
                  <option value="Palatino">Palatino</option>
                </select>
              </div>

              {/* Font Size */}
              <div>
                <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
                  <span>Font Size</span>
                  <span className="text-gray-500">{element.properties.fontSize}px</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="8"
                    max="120"
                    step="1"
                    value={element.properties.fontSize}
                    onChange={(e) =>
                      updateElement(currentPageId, element.id, {
                        properties: {
                          ...element.properties,
                          fontSize: parseInt(e.target.value),
                        },
                      })
                    }
                    className="flex-1 h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <input
                    type="number"
                    min="8"
                    max="120"
                    value={element.properties.fontSize}
                    onChange={(e) =>
                      updateElement(currentPageId, element.id, {
                        properties: {
                          ...element.properties,
                          fontSize: parseInt(e.target.value) || 16,
                        },
                      })
                    }
                    className="w-16 px-2 py-1 bg-white/40 border border-white/30 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-400"
                  />
                </div>
              </div>

              {/* Font Weight */}
              <div>
                <label className="text-xs font-medium text-gray-700 mb-2 block">Font Weight</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      updateElement(currentPageId, element.id, {
                        properties: {
                          ...element.properties,
                          fontWeight: 'normal',
                        },
                      })
                    }
                    className={`px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
                      element.properties.fontWeight === 'normal'
                        ? 'bg-primary-500 text-white'
                        : 'bg-white/50 hover:bg-white/70 text-gray-700'
                    }`}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() =>
                      updateElement(currentPageId, element.id, {
                        properties: {
                          ...element.properties,
                          fontWeight: 'bold',
                        },
                      })
                    }
                    className={`px-3 py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
                      element.properties.fontWeight === 'bold'
                        ? 'bg-primary-500 text-white'
                        : 'bg-white/50 hover:bg-white/70 text-gray-700'
                    }`}
                  >
                    Bold
                  </button>
                </div>
              </div>

              {/* Text Alignment */}
              <div>
                <label className="text-xs font-medium text-gray-700 mb-2 block">Text Alignment</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['left', 'center', 'right'] as const).map((align) => (
                    <button
                      key={align}
                      onClick={() =>
                        updateElement(currentPageId, element.id, {
                          properties: {
                            ...element.properties,
                            align,
                          },
                        })
                      }
                      className={`px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
                        element.properties.align === align
                          ? 'bg-primary-500 text-white'
                          : 'bg-white/50 hover:bg-white/70 text-gray-700'
                      }`}
                    >
                      {align === 'left' && '←'}
                      {align === 'center' && '↔'}
                      {align === 'right' && '→'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Line Height */}
              <div>
                <label className="flex justify-between text-xs font-medium text-gray-700 mb-2">
                  <span>Line Height</span>
                  <span className="text-gray-500">{element.properties.lineHeight.toFixed(2)}</span>
                </label>
                <input
                  type="range"
                  min="0.8"
                  max="3"
                  step="0.1"
                  value={element.properties.lineHeight}
                  onChange={(e) =>
                    updateElement(currentPageId, element.id, {
                      properties: {
                        ...element.properties,
                        lineHeight: parseFloat(e.target.value),
                      },
                    })
                  }
                  className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>

              {/* Text Color */}
              <div>
                <label className="text-xs font-medium text-gray-700 mb-2 block">Text Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={element.properties.color}
                    onChange={(e) =>
                      updateElement(currentPageId, element.id, {
                        properties: {
                          ...element.properties,
                          color: e.target.value,
                        },
                      })
                    }
                    className="w-12 h-10 rounded-lg cursor-pointer border-2 border-white/30"
                  />
                  <input
                    type="text"
                    value={element.properties.color}
                    onChange={(e) =>
                      updateElement(currentPageId, element.id, {
                        properties: {
                          ...element.properties,
                          color: e.target.value,
                        },
                      })
                    }
                    className="flex-1 px-3 py-2 bg-white/40 border border-white/30 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="#000000"
                  />
                </div>
              </div>
            </div>
          </GlassPanel>
        </>
      )}

      {/* Animation Controls */}
      <AnimationControls
        elementId={element.id}
        pageId={currentPageId}
        currentAnimation={element.animation}
      />
    </div>
  );
};
