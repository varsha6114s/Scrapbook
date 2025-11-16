import React, { useState, useEffect } from 'react';
import { GlassPanel } from '../ui/GlassPanel';
import { Button } from '../ui/Button';
import { useProjectStore } from '../../stores/projectStore';
import { generateSuggestions } from '../../services/suggestionEngine';
import type { SmartSuggestion } from '../../types/api';
import { useToast } from '../ui/Toast';

export const SuggestionsPanel: React.FC = () => {
  const [suggestions, setSuggestions] = useState<SmartSuggestion[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const { currentProject, currentPageId, addElement, updateElement } = useProjectStore();
  const { showToast } = useToast();

  // Generate suggestions when page changes
  useEffect(() => {
    if (!currentProject || !currentPageId) {
      setSuggestions([]);
      return;
    }

    const currentPage = currentProject.pages.find((p) => p.id === currentPageId);
    if (!currentPage) {
      setSuggestions([]);
      return;
    }

    const newSuggestions = generateSuggestions(currentPage);
    // Filter out dismissed suggestions
    const filteredSuggestions = newSuggestions.filter((s: SmartSuggestion) => !dismissedIds.has(s.id));
    setSuggestions(filteredSuggestions);
  }, [currentProject, currentPageId, dismissedIds]);

  const handleDismiss = (suggestionId: string) => {
    setDismissedIds((prev) => new Set([...prev, suggestionId]));
    setSuggestions((prev) => prev.filter((s) => s.id !== suggestionId));
  };

  const handleApplySuggestion = (suggestion: SmartSuggestion) => {
    if (!currentProject || !currentPageId) return;

    const currentPage = currentProject.pages.find((p) => p.id === currentPageId);
    if (!currentPage) return;

    try {
      switch (suggestion.action.type) {
        case 'add_content':
          showToast(
            `Consider adding ${suggestion.action.recommendation} to your page!`,
            'info'
          );
          break;

        case 'color_palette':
          // Show color palette suggestion
          showToast(
            'Try these complementary colors in your design!',
            'success'
          );
          break;

        case 'fix_overlap':
          // Auto-adjust overlapping elements
          const overlaps = suggestion.action.overlaps as Array<{ id1: string; id2: string }>;
          overlaps.forEach((overlap, index) => {
            const element = currentPage.elements.find((el) => el.id === overlap.id2);
            if (element) {
              updateElement(currentPageId, overlap.id2, {
                x: element.x + 50 * (index + 1),
                y: element.y + 50 * (index + 1),
              });
            }
          });
          showToast('Elements repositioned to reduce overlap!', 'success');
          break;

        case 'add_text':
          // Add a text element
          const textElement = {
            id: `text-${Date.now()}`,
            type: 'text' as const,
            x: currentPage.width / 2 - 200,
            y: 100,
            width: 400,
            height: 80,
            rotation: 0,
            zIndex: 100,
            opacity: 1,
            locked: false,
            properties: {
              content: 'Add your caption here',
              fontFamily: 'Arial',
              fontSize: 28,
              fontWeight: 'bold' as const,
              color: '#333333',
              align: 'center' as const,
              lineHeight: 1.4,
            },
          };
          addElement(currentPageId, textElement);
          showToast('Caption added! Edit it to tell your story.', 'success');
          break;

        case 'add_sticker':
          showToast(
            `Try generating ${suggestion.action.theme} stickers from the AI Tools panel!`,
            'info'
          );
          break;

        case 'adjust_spacing':
          // Distribute elements more evenly
          const elements = [...currentPage.elements];
          const spacing = suggestion.action.recommendedSpacing;
          elements.forEach((el, index) => {
            const row = Math.floor(index / 3);
            const col = index % 3;
            updateElement(currentPageId, el.id, {
              x: 100 + col * spacing,
              y: 100 + row * spacing,
            });
          });
          showToast('Elements spaced out for better clarity!', 'success');
          break;

        case 'balance_layout':
          // Move elements to balance left/right
          const leftElements = currentPage.elements.filter((el) => el.x < currentPage.width / 2);
          const rightElements = currentPage.elements.filter((el) => el.x >= currentPage.width / 2);
          
          if (leftElements.length > rightElements.length) {
            // Move some left elements to the right
            const toMove = leftElements.slice(0, Math.ceil((leftElements.length - rightElements.length) / 2));
            toMove.forEach((el) => {
              updateElement(currentPageId, el.id, {
                x: el.x + currentPage.width / 2,
              });
            });
          } else {
            // Move some right elements to the left
            const toMove = rightElements.slice(0, Math.ceil((rightElements.length - leftElements.length) / 2));
            toMove.forEach((el) => {
              updateElement(currentPageId, el.id, {
                x: el.x - currentPage.width / 2,
              });
            });
          }
          showToast('Layout balanced!', 'success');
          break;

        default:
          showToast('Suggestion applied!', 'success');
      }

      // Dismiss the suggestion after applying
      handleDismiss(suggestion.id);
    } catch (error) {
      showToast('Failed to apply suggestion', 'error');
      console.error('Error applying suggestion:', error);
    }
  };

  const getSuggestionIcon = (type: SmartSuggestion['type']) => {
    switch (type) {
      case 'color':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
            />
          </svg>
        );
      case 'sticker':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case 'text':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
            />
          </svg>
        );
      case 'layout':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z"
            />
          </svg>
        );
    }
  };

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 w-80 z-50 transition-all duration-300">
      <GlassPanel className="overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/20">
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-purple-600"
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
            <h3 className="font-semibold text-gray-800">Smart Suggestions</h3>
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
              {suggestions.length}
            </span>
          </div>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg
              className={`w-5 h-5 transition-transform ${isMinimized ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* Suggestions List */}
        {!isMinimized && (
          <div className="max-h-96 overflow-y-auto">
            {suggestions.map((suggestion) => (
              <div
                key={suggestion.id}
                className="p-4 border-b border-white/10 hover:bg-white/30 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 text-purple-600 mt-1">
                    {getSuggestionIcon(suggestion.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-800 text-sm mb-1">
                      {suggestion.title}
                    </h4>
                    <p className="text-xs text-gray-600 mb-3">{suggestion.description}</p>

                    {/* Color palette preview */}
                    {suggestion.type === 'color' && suggestion.action.colors && (
                      <div className="flex gap-1 mb-3">
                        {suggestion.action.colors.slice(0, 5).map((color: string, index: number) => (
                          <div
                            key={index}
                            className="w-6 h-6 rounded border border-gray-300"
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleApplySuggestion(suggestion)}
                        size="sm"
                        className="text-xs"
                      >
                        Apply
                      </Button>
                      <Button
                        onClick={() => handleDismiss(suggestion.id)}
                        variant="secondary"
                        size="sm"
                        className="text-xs"
                      >
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassPanel>
    </div>
  );
};
