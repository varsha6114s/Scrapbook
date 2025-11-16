# Asset Manager Integration Guide

This guide shows how to integrate the Asset Manager components into your scrapbook application.

## Components Overview

### 1. AssetManager (Main Component)
The all-in-one component that includes upload and library functionality.

```tsx
import { AssetManager } from './components/assets';

<AssetManager
  projectId={currentProject?.id}
  onAssetAdded={(asset) => console.log('Asset added:', asset)}
  showUpload={true}
  showLibrary={true}
/>
```

### 2. AssetUpload (Standalone Upload)
For upload-only functionality.

```tsx
import { AssetUpload } from './components/assets';

<AssetUpload
  projectId={currentProject?.id}
  onUploadComplete={(assets) => {
    console.log('Uploaded:', assets);
  }}
  onUploadError={(error) => {
    console.error('Upload failed:', error);
  }}
  maxFileSize={25} // MB
  acceptedTypes={['image/jpeg', 'image/png', 'video/mp4']}
/>
```

### 3. AssetLibrary (Standalone Library)
For browsing and managing existing assets.

```tsx
import { AssetLibrary } from './components/assets';

<AssetLibrary
  onAssetSelect={(asset) => {
    console.log('Selected:', asset);
  }}
  onAssetDelete={(assetId) => {
    console.log('Deleted:', assetId);
  }}
  selectedAssetId={selectedAsset?.id}
  showActions={true}
/>
```

### 4. AssetDetailModal
Modal for viewing asset details.

```tsx
import { AssetDetailModal } from './components/assets';

<AssetDetailModal
  asset={selectedAsset}
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  onDelete={(assetId) => handleDelete(assetId)}
  onAddToCanvas={(asset) => addToCanvas(asset)}
/>
```

## Integration Examples

### Example 1: Add to Sidebar

```tsx
import { AssetManager } from './components/assets';

function App() {
  const { currentProject } = useProjectStore();

  return (
    <MainLayout
      leftSidebar={
        <div className="h-full flex flex-col gap-4 p-4">
          <PageThumbnailSidebar />
          <PageOperations />
        </div>
      }
      rightSidebar={
        <div className="h-full flex flex-col gap-4 p-4">
          <AssetManager
            projectId={currentProject?.id}
            onAssetAdded={(asset) => {
              console.log('New asset:', asset);
            }}
          />
        </div>
      }
    >
      <CanvasEditor />
    </MainLayout>
  );
}
```

### Example 2: Add to Toolbar

```tsx
import { useState } from 'react';
import { AssetManager } from './components/assets';
import { Modal } from './components/ui/Modal';
import { Button } from './components/ui/Button';

function Toolbar() {
  const [showAssets, setShowAssets] = useState(false);

  return (
    <>
      <Button onClick={() => setShowAssets(true)}>
        Manage Assets
      </Button>

      <Modal
        isOpen={showAssets}
        onClose={() => setShowAssets(false)}
        title="Asset Manager"
        size="xl"
      >
        <AssetManager />
      </Modal>
    </>
  );
}
```

### Example 3: Drag and Drop to Canvas

The AssetLibrary automatically supports drag-and-drop. To enable dropping on the canvas:

```tsx
import { useAssetDragToCanvas } from './hooks/useAssetDragToCanvas';

function CanvasEditor() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const { handleCanvasDrop, handleCanvasDragOver } = useAssetDragToCanvas();

  return (
    <div
      ref={canvasRef}
      onDrop={(e) => handleCanvasDrop(e, canvasRef)}
      onDragOver={handleCanvasDragOver}
      className="canvas-container"
    >
      {/* Canvas content */}
    </div>
  );
}
```

### Example 4: Programmatic Asset Addition

```tsx
import { useAssetDragToCanvas } from './hooks/useAssetDragToCanvas';

function MyComponent() {
  const { addAssetToCanvas } = useAssetDragToCanvas();

  const handleAddAsset = (asset: Asset) => {
    // Add at specific position
    addAssetToCanvas(asset, { x: 100, y: 100 });
    
    // Or add at default position (center)
    addAssetToCanvas(asset);
  };

  return (
    <AssetLibrary
      onAssetSelect={handleAddAsset}
    />
  );
}
```

## Features

### Upload Features
- ✅ Drag and drop file upload
- ✅ Multiple file selection
- ✅ Upload progress with percentage
- ✅ Estimated time remaining
- ✅ File type validation
- ✅ File size validation
- ✅ Error handling with user feedback

### Library Features
- ✅ Grid layout with thumbnails
- ✅ Search by filename
- ✅ Filter by type (all/image/video)
- ✅ Sort by name, date, type, or size
- ✅ Asset metadata display (size, dimensions, date)
- ✅ Delete with confirmation
- ✅ Drag to canvas support

### Asset Management Features
- ✅ Asset detail modal with full preview
- ✅ Download asset
- ✅ Copy asset URL
- ✅ Add to canvas button
- ✅ Delete with confirmation
- ✅ Video playback support

## Styling

All components use the glassmorphism design system with:
- Backdrop blur effects
- Transparent backgrounds
- Smooth animations
- Hover effects
- Responsive layouts

## API Integration

The components automatically integrate with the backend API through `apiClient`:

- `POST /api/assets/upload` - Upload files
- `GET /api/assets` - List assets
- `DELETE /api/assets/:id` - Delete asset

Make sure your backend implements these endpoints according to the API specification.

## Type Safety

All components are fully typed with TypeScript:

```typescript
import type { Asset } from './types/api';
import type { Element } from './types/project';
```

## Error Handling

Components include comprehensive error handling:
- Network errors
- Validation errors
- Upload failures
- API errors

All errors are displayed to users with helpful messages.

## Performance

- Lazy loading of thumbnails
- Debounced search
- Optimized re-renders
- Efficient drag-and-drop

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Drag and drop API
- File API
- Clipboard API (for copy URL)
