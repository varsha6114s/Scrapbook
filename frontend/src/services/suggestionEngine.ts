import type { Page, TextProperties } from '../types';
import type { SmartSuggestion } from '../types/api';
import { isTextElement } from '../types/project';

// Color utility functions
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h >= 0 && h < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (h >= 60 && h < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (h >= 180 && h < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (h >= 240 && h < 300) {
    r = x;
    g = 0;
    b = c;
  } else if (h >= 300 && h < 360) {
    r = c;
    g = 0;
    b = x;
  }

  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Analyze current page layout
function analyzeLayout(page: Page): {
  elementCount: number;
  hasImages: boolean;
  hasText: boolean;
  hasStickers: boolean;
  averageSpacing: number;
  overlappingElements: Array<{ id1: string; id2: string }>;
  colorPalette: string[];
} {
  const elements = page.elements;
  const elementCount = elements.length;

  // Count element types
  const hasImages = elements.some((el) => el.type === 'image');
  const hasText = elements.some((el) => el.type === 'text');
  const hasStickers = elements.some((el) => el.type === 'sticker');

  // Calculate average spacing between elements
  let totalSpacing = 0;
  let spacingCount = 0;

  for (let i = 0; i < elements.length; i++) {
    for (let j = i + 1; j < elements.length; j++) {
      const el1 = elements[i];
      const el2 = elements[j];
      const dx = el1.x - el2.x;
      const dy = el1.y - el2.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      totalSpacing += distance;
      spacingCount++;
    }
  }

  const averageSpacing = spacingCount > 0 ? totalSpacing / spacingCount : 0;

  // Detect overlapping elements
  const overlappingElements: Array<{ id1: string; id2: string }> = [];

  for (let i = 0; i < elements.length; i++) {
    for (let j = i + 1; j < elements.length; j++) {
      const el1 = elements[i];
      const el2 = elements[j];

      const overlap =
        el1.x < el2.x + el2.width &&
        el1.x + el1.width > el2.x &&
        el1.y < el2.y + el2.height &&
        el1.y + el1.height > el2.y;

      if (overlap) {
        overlappingElements.push({ id1: el1.id, id2: el2.id });
      }
    }
  }

  // Extract color palette from elements
  const colorPalette: string[] = [];

  elements.forEach((el) => {
    if (isTextElement(el)) {
      const textProps = el.properties as TextProperties;
      if (textProps.color && !colorPalette.includes(textProps.color)) {
        colorPalette.push(textProps.color);
      }
    }
    if (el.background?.color && !colorPalette.includes(el.background.color)) {
      colorPalette.push(el.background.color);
    }
    if (el.border?.color && !colorPalette.includes(el.border.color)) {
      colorPalette.push(el.border.color);
    }
  });

  // Add page background color
  if (page.backgroundColor && !colorPalette.includes(page.backgroundColor)) {
    colorPalette.push(page.backgroundColor);
  }

  return {
    elementCount,
    hasImages,
    hasText,
    hasStickers,
    averageSpacing,
    overlappingElements,
    colorPalette,
  };
}

// Generate complementary colors
function getComplementaryColors(colorPalette: string[]): string[] {
  const complementaryColors: string[] = [];

  colorPalette.forEach((color) => {
    const rgb = hexToRgb(color);
    if (!rgb) return;

    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

    // Generate complementary color (opposite on color wheel)
    const complementaryHue = (hsl.h + 180) % 360;
    const complementary = hslToHex(complementaryHue, hsl.s, hsl.l);

    if (!complementaryColors.includes(complementary)) {
      complementaryColors.push(complementary);
    }

    // Generate analogous colors (adjacent on color wheel)
    const analogous1 = hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l);
    const analogous2 = hslToHex((hsl.h - 30 + 360) % 360, hsl.s, hsl.l);

    if (!complementaryColors.includes(analogous1)) {
      complementaryColors.push(analogous1);
    }
    if (!complementaryColors.includes(analogous2)) {
      complementaryColors.push(analogous2);
    }
  });

  return complementaryColors.slice(0, 5); // Return top 5
}

// Generate smart suggestions
export function generateSuggestions(page: Page): SmartSuggestion[] {
  const suggestions: SmartSuggestion[] = [];
  const analysis = analyzeLayout(page);

  // Suggestion 1: Add more content if page is sparse
  if (analysis.elementCount < 3) {
    suggestions.push({
      id: `suggestion-${Date.now()}-1`,
      type: 'layout',
      title: 'Add More Content',
      description: `Your page has only ${analysis.elementCount} element${
        analysis.elementCount === 1 ? '' : 's'
      }. Consider adding more photos, text, or stickers to fill the space.`,
      action: {
        type: 'add_content',
        recommendation: !analysis.hasImages
          ? 'images'
          : !analysis.hasText
          ? 'text'
          : 'stickers',
      },
    });
  }

  // Suggestion 2: Suggest complementary colors
  if (analysis.colorPalette.length > 0) {
    const complementaryColors = getComplementaryColors(analysis.colorPalette);
    if (complementaryColors.length > 0) {
      suggestions.push({
        id: `suggestion-${Date.now()}-2`,
        type: 'color',
        title: 'Try Complementary Colors',
        description: 'These colors would complement your current palette beautifully.',
        action: {
          type: 'color_palette',
          colors: complementaryColors,
          currentPalette: analysis.colorPalette,
        },
      });
    }
  }

  // Suggestion 3: Fix overlapping elements
  if (analysis.overlappingElements.length > 0) {
    suggestions.push({
      id: `suggestion-${Date.now()}-3`,
      type: 'layout',
      title: 'Adjust Overlapping Elements',
      description: `${analysis.overlappingElements.length} element${
        analysis.overlappingElements.length === 1 ? '' : 's'
      } are overlapping. Consider repositioning them for better readability.`,
      action: {
        type: 'fix_overlap',
        overlaps: analysis.overlappingElements,
      },
    });
  }

  // Suggestion 4: Add text if missing
  if (!analysis.hasText && analysis.hasImages) {
    suggestions.push({
      id: `suggestion-${Date.now()}-4`,
      type: 'text',
      title: 'Add a Caption',
      description: 'Your photos would look great with a caption or title!',
      action: {
        type: 'add_text',
        suggestion: 'Add a meaningful caption to tell your story',
      },
    });
  }

  // Suggestion 5: Add stickers for decoration
  if (!analysis.hasStickers && analysis.elementCount > 0) {
    const themes = ['nature', 'emoji', 'doodle', 'vintage', 'kawaii'];
    const randomTheme = themes[Math.floor(Math.random() * themes.length)];

    suggestions.push({
      id: `suggestion-${Date.now()}-5`,
      type: 'sticker',
      title: 'Add Decorative Stickers',
      description: 'Stickers can add personality and fun to your scrapbook!',
      action: {
        type: 'add_sticker',
        theme: randomTheme,
      },
    });
  }

  // Suggestion 6: Improve spacing if elements are too close
  if (analysis.elementCount > 2 && analysis.averageSpacing < 100) {
    suggestions.push({
      id: `suggestion-${Date.now()}-6`,
      type: 'layout',
      title: 'Increase Element Spacing',
      description: 'Your elements are quite close together. Adding more space can improve visual clarity.',
      action: {
        type: 'adjust_spacing',
        currentSpacing: analysis.averageSpacing,
        recommendedSpacing: 150,
      },
    });
  }

  // Suggestion 7: Balance layout if too many elements on one side
  if (analysis.elementCount > 3) {
    const leftElements = page.elements.filter((el) => el.x < page.width / 2).length;
    const rightElements = page.elements.filter((el) => el.x >= page.width / 2).length;
    const imbalance = Math.abs(leftElements - rightElements);

    if (imbalance > 2) {
      suggestions.push({
        id: `suggestion-${Date.now()}-7`,
        type: 'layout',
        title: 'Balance Your Layout',
        description: 'Your layout is weighted to one side. Consider redistributing elements for better balance.',
        action: {
          type: 'balance_layout',
          leftCount: leftElements,
          rightCount: rightElements,
        },
      });
    }
  }

  return suggestions;
}