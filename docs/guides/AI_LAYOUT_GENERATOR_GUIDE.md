# AI Layout Generator - User Guide

## Overview
The AI Layout Generator automatically creates beautiful, professional layouts from your selected images using AI-powered analysis and design templates.

## How to Use

### 1. Open the Layout Generator
- Look for the **AI Tools** panel in the right sidebar
- Click the **"Generate Layout"** button with the grid icon

### 2. Select Images
- Choose **3-6 images** from your asset library
- Click on images to select them
- Selected images show a numbered badge (1, 2, 3, etc.)
- Click again to deselect
- Maximum 6 images allowed

### 3. Choose a Style (Optional)
You can optionally select a preferred layout style:
- **Polaroid Grid**: Classic polaroid-style photos with slight rotation
- **Artistic Collage**: Overlapping images with varied sizes and angles
- **Film Strip**: Horizontal or vertical film strip arrangement
- **Journaling Layout**: Images with space for text and journaling
- **Grid Layout**: Clean grid arrangement with equal spacing

If no style is selected, the AI will generate a variety of layouts.

### 4. Generate Layouts
- Click the **"Generate Layouts"** button
- Wait up to 10 seconds for AI processing
- The system will analyze your images and create 3-5 layout options

### 5. Preview and Select
- Review the generated layout options
- Hover over each layout to see:
  - Layout style name
  - Confidence score (how well it matches your images)
- Click on your favorite layout to apply it to the canvas

### 6. Layout Applied!
- The selected layout is automatically applied to your current page
- All images are positioned, sized, and rotated according to the layout
- You can now customize individual elements as needed

## Tips for Best Results

### Image Selection
- **Variety**: Mix different subjects and compositions for interesting layouts
- **Quality**: Use high-resolution images for best results
- **Theme**: Select images that work well together thematically
- **Count**: 4-5 images often produce the most balanced layouts

### Style Selection
- **Polaroid Grid**: Best for 4-6 images of similar importance
- **Collage**: Great for 3-5 images with varied sizes
- **Film Strip**: Perfect for sequential or story-telling images
- **Journaling**: Ideal when you plan to add text captions
- **Grid**: Best for 4 or 6 images that should have equal emphasis

### After Applying
- Use the **Transform Controls** to adjust individual elements
- Add **filters and effects** to enhance your images
- Include **text elements** for captions and titles
- Apply **animations** to make your layout dynamic

## Technical Details

### AI Analysis
The system analyzes each image for:
- **Subject**: Main content and theme
- **Mood**: Overall feeling and atmosphere
- **Colors**: Dominant color palette (3 colors)

This analysis helps create layouts that complement your images.

### Layout Generation
- **Processing Time**: Up to 10 seconds
- **Options Generated**: 3-5 layouts per request
- **Confidence Scoring**: Each layout receives a confidence score (0-100%)
- **Sorting**: Layouts are sorted by confidence, with best matches first

### Canvas Integration
- **Z-Index**: New elements are placed above existing ones
- **Positioning**: Absolute positioning based on 800x600 canvas
- **Rotation**: Elements may be rotated for visual interest
- **Transitions**: Smooth 300ms transition when applying layouts

## Troubleshooting

### "Please select at least 3 images"
- You need to select a minimum of 3 images
- Click on images in the grid to select them

### "Maximum 6 images allowed"
- The system supports up to 6 images per layout
- Deselect some images before adding more

### "Failed to generate layouts"
- Check your internet connection
- Ensure the backend server is running
- Verify OpenAI API key is configured (for production)

### Layout doesn't look right
- Try a different style option
- Generate again for new variations
- Manually adjust elements after applying

## API Configuration

### Development
The system uses mock data for image analysis in development mode.

### Production
To enable full AI features:
1. Set `OPENAI_API_KEY` in backend `.env` file
2. Ensure OpenAI API credits are available
3. Restart the backend server

## Future Features

Coming soon:
- **Caption Writer**: AI-generated captions with tone selection
- **Sticker Generator**: Custom stickers based on themes
- **Smart Suggestions**: Context-aware design recommendations
- **Layout Customization**: Adjust layouts before applying
- **Save Templates**: Save favorite layouts for reuse

## Support

For issues or questions:
- Check the implementation summary: `TASK_16_IMPLEMENTATION_SUMMARY.md`
- Review the design document: `.kiro/specs/ai-scrapbook-builder/design.md`
- Check requirements: `.kiro/specs/ai-scrapbook-builder/requirements.md`

