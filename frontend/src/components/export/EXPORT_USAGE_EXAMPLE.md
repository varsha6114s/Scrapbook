# Export Modal Usage Guide

## Overview

The ExportModal component provides a comprehensive UI for exporting scrapbook projects in multiple formats (PDF, ZIP, MP4, PNG). It supports both server-side and client-side export methods.

## Features

- **Multiple Export Formats**:
  - PDF: Multi-page document with quality options
  - ZIP: Complete project archive with assets
  - MP4: Video with animations and transitions
  - PNG: High-resolution images (single or all pages)

- **Format-Specific Options**:
  - PDF: Quality (standard/high), page range selection
  - MP4: Resolution (720p/1080p/4K), frame rate (30/60 FPS), audio inclusion
  - PNG: Resolution scale (1x/2x/3x), single page or all pages

- **Progress Tracking**: Real-time progress bar with percentage
- **Error Handling**: User-friendly error messages
- **Download Management**: Automatic download for client-side exports, download button for server-side exports

## Usage Example

```tsx
import React, { useState } from 'react';
import { ExportModal } from '../components/export';
import { Button } from '../components/ui/Button';
import { useProjectStore } from '../stores/projectStore';

const MyComponent: React.FC = () => {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const { currentProject } = useProjectStore();

  if (!currentProject) {
    return <div>No project loaded</div>;
  }

  return (
    <div>
      <Button
        variant="primary"
        onClick={() => setIsExportModalOpen(true)}
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        }
      >
        Export Project
      </Button>

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        project={currentProject}
      />
    </div>
  );
};

export default MyComponent;
```

## Integration with Toolbar

```tsx
// In your MainLayout or Toolbar component
import { ExportModal } from '../components/export';

const Toolbar: React.FC = () => {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const { currentProject } = useProjectStore();

  return (
    <div className="toolbar">
      {/* Other toolbar buttons */}
      
      <Button
        variant="secondary"
        onClick={() => setIsExportModalOpen(true)}
        disabled={!currentProject}
      >
        Export
      </Button>

      {currentProject && (
        <ExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          project={currentProject}
        />
      )}
    </div>
  );
};
```

## Export Formats

### PDF Export
- Exports all pages as a multi-page PDF document
- Options: Quality (standard 300 DPI or high 600 DPI), page range
- Server-side processing
- Best for: Printing, sharing as document

### ZIP Export
- Packages project JSON and all assets into a compressed archive
- Includes: project.json, assets folder, README.txt
- Server-side processing
- Best for: Backup, transferring projects, archiving

### MP4 Export
- Renders pages with animations as a video
- Options: Resolution (720p/1080p/4K), frame rate (30/60 FPS), audio
- Server-side processing with ffmpeg
- Best for: Social media, presentations, showcasing animations

### PNG Export
- Exports pages as high-resolution PNG images
- Options: Scale (1x/2x/3x), single page or all pages
- **Client-side processing** using Canvas API
- Best for: Web use, individual page sharing, high-quality images

## Client-Side PNG Export

The PNG export is handled entirely in the browser using the Canvas API:

1. Creates an offscreen canvas at the specified resolution
2. Renders the page background and all elements
3. Applies filters, shadows, and transformations
4. Converts to PNG blob and triggers download

**Advantages**:
- No server processing required
- Instant export
- Works offline
- No file size limits

**Limitations**:
- May be slower for very complex pages
- Limited by browser memory
- CORS restrictions on external images

## Error Handling

The modal handles various error scenarios:
- Network errors (server-side exports)
- Invalid page selection
- Missing assets
- Export timeout
- Browser compatibility issues

Errors are displayed in a user-friendly format with suggestions for resolution.

## Progress Tracking

For long-running exports:
- Real-time progress bar
- Percentage completion
- Estimated time remaining (for server-side exports)
- Smooth animations

## Styling

The modal uses the application's glassmorphism design system:
- Backdrop blur effects
- Smooth transitions
- Hover animations
- Responsive layout

## API Integration

Server-side exports use the following API endpoints:
- `POST /api/export/pdf` - PDF export
- `POST /api/export/zip` - ZIP export
- `POST /api/export/mp4` - MP4 export
- `POST /api/export/png` - PNG export (fallback)

See `frontend/src/services/api.ts` for API client implementation.

## Utilities

The export functionality uses utility functions from `frontend/src/utils/exportCanvas.ts`:

- `exportPageToPng(page, scale)` - Export single page to PNG
- `exportAllPagesToPng(pages, projectTitle, scale, onProgress)` - Export all pages
- `downloadBlob(blob, filename)` - Trigger file download

These utilities can be used independently for custom export implementations.
