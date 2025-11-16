# Visual Effects and Filters Guide

## Overview
This guide explains how to use the visual effects and filters system in the AI Scrapbook Builder.

## Components

### 1. FilterPanel
Located in the Style Editor when an image element is selected.

**Preset Filters:**
- **None:** No filter applied (default)
- **Vintage:** Warm, slightly desaturated look (brightness: 0.9, contrast: 1.1, saturation: 0.7)
- **B&W:** Black and white (saturation: 0, contrast: 1.2)
- **Sepia:** Classic sepia tone (brightness: 1.1, contrast: 0.9, saturation: 0.5)
- **Vibrant:** Enhanced colors (brightness: 1.1, contrast: 1.2, saturation: 1.5)

**Manual Adjustments:**
- **Brightness:** 0-2 (1 = normal, <1 = darker, >1 = brighter)
- **Contrast:** 0-2 (1 = normal, <1 = less contrast, >1 = more contrast)
- **Saturation:** 0-2 (0 = grayscale, 1 = normal, 2 = very saturated)
- **Blur:** 0-20px (0 = sharp, 20 = very blurred)

### 2. ShadowPanel
Available for both image and sticker elements.

**Controls:**
- **Toggle:** Enable/disable shadow effect
- **Horizontal Offset:** -50 to 50px (negative = left, positive = right)
- **Vertical Offset:** -50 to 50px (negative = up, positive = down)
- **Blur Radius:** 0-50px (0 = sharp shadow, 50 = very soft shadow)
- **Color:** Any hex color (default: #000000)

**Preview:** Shows a live preview of the shadow effect

### 3. CropPanel
Available only for image elements.

**Controls:**
- **Toggle:** Enable/disable crop
- **X Position:** Horizontal position of crop area
- **Y Position:** Vertical position of crop area
- **Width:** Width of crop area (minimum 10px)
- **Height:** Height of crop area (minimum 10px)

**Features:**
- Non-destructive cropping (original image preserved)
- Automatic boundary validation
- Reset button to restore full image
- Real-time crop info display

## Usage

### Applying Filters to an Image

1. Select an image element on the canvas
2. Open the Style Editor in the right sidebar
3. Scroll to the "Filters" section
4. Choose a preset filter OR adjust individual sliders
5. Changes apply in real-time

### Adding a Shadow

1. Select an image or sticker element
2. Open the Style Editor
3. Scroll to the "Shadow" section
4. Toggle the shadow switch to ON
5. Adjust offset, blur, and color as desired
6. Preview updates in real-time

### Cropping an Image

1. Select an image element
2. Open the Style Editor
3. Scroll to the "Crop" section
4. Toggle the crop switch to ON
5. Adjust position and size sliders
6. Click "Reset Crop" to restore full image

## Technical Details

### Filter Implementation
- Uses Konva.js filters with GPU acceleration
- Filters are cached for performance
- Multiple filters can be combined
- Preset filters override manual adjustments

### Shadow Implementation
- Uses Konva shadow properties
- Rendered on the GPU for smooth performance
- Works with transparency (PNG images/stickers)

### Crop Implementation
- Non-destructive (stores crop coordinates)
- Applied using Konva crop property
- Original image data preserved
- Can be reset at any time

## Performance Tips

1. **Blur Filter:** High blur values (>10px) can impact performance on large images
2. **Multiple Filters:** Combining many filters may require re-caching
3. **Shadow Blur:** Very high blur values (>30px) can be computationally expensive
4. **Crop First:** Cropping before applying filters can improve performance

## Keyboard Shortcuts

- **Select Element:** Click on canvas element
- **Deselect:** Click on empty canvas area
- **Undo:** Ctrl/Cmd + Z (via project store history)
- **Redo:** Ctrl/Cmd + Shift + Z (via project store history)

## API Reference

### ImageFilters Interface
```typescript
interface ImageFilters {
  brightness: number;  // 0-2, default 1
  contrast: number;    // 0-2, default 1
  saturation: number;  // 0-2, default 1
  blur: number;        // 0-20, default 0
  preset?: FilterType; // 'none' | 'vintage' | 'blackAndWhite' | 'sepia' | 'vibrant'
}
```

### ShadowEffect Interface
```typescript
interface ShadowEffect {
  offsetX: number;  // -50 to 50
  offsetY: number;  // -50 to 50
  blur: number;     // 0-50
  color: string;    // hex color
}
```

### CropData Interface
```typescript
interface CropData {
  x: number;      // horizontal position
  y: number;      // vertical position
  width: number;  // crop width (min 10)
  height: number; // crop height (min 10)
}
```

## Troubleshooting

**Filters not applying:**
- Ensure element is selected
- Check that element type is 'image'
- Try resetting filters and reapplying

**Shadow not visible:**
- Check shadow is toggled ON
- Increase blur radius
- Adjust offset values
- Try a darker shadow color

**Crop not working:**
- Ensure element type is 'image'
- Check crop is toggled ON
- Verify crop area is within image bounds

## Future Enhancements

Potential additions for future versions:
- Custom filter presets
- Gradient shadows
- Advanced crop tools (aspect ratio lock, rotate)
- Filter intensity slider
- Batch apply filters to multiple elements
