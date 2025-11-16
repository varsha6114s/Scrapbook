# IndexedDB Storage Layer

This directory contains the IndexedDB storage layer implementation for the AI-Powered Scrapbook Builder.

## Overview

The storage layer provides:
- **Local persistence** using IndexedDB
- **Autosave functionality** with debouncing
- **Cloud synchronization** with retry logic
- **Fallback to localStorage** for browsers without IndexedDB support

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Components                      │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────┐
│              useProjectPersistence Hook                  │
│  (Combines autosave + cloud sync)                       │
└─────────────┬───────────────────┬───────────────────────┘
              │                   │
              ▼                   ▼
    ┌─────────────────┐  ┌─────────────────┐
    │  useAutosave    │  │  useCloudSync   │
    │  Hook           │  │  Hook           │
    └────────┬────────┘  └────────┬────────┘
             │                    │
             ▼                    ▼
    ┌─────────────────┐  ┌─────────────────┐
    │  storageService │  │   apiClient     │
    │  (IndexedDB)    │  │   (Backend)     │
    └─────────────────┘  └─────────────────┘
```

## Files

### `storage.ts`
Core IndexedDB wrapper service with CRUD operations for:
- **Projects**: Full project data with sync status
- **Autosaves**: Last 10 versions per project with timestamps
- **Assets**: Blob storage for media files

### `useAutosave.ts`
React hook for automatic local saving:
- Debounced saves (default 3 seconds)
- Maintains last 10 autosave versions
- Status tracking (saved, saving, error, unsaved)
- Manual save trigger
- Autosave version management

### `useCloudSync.ts`
React hook for cloud synchronization:
- Automatic sync queue management
- Exponential backoff retry on failure
- Upload project JSON to backend
- Upload assets to S3 using presigned URLs
- Offline detection and queue persistence

### `useProjectPersistence.ts`
Combined hook that orchestrates both autosave and cloud sync.

## Usage

### Basic Usage

```tsx
import { useProjectPersistence } from '../hooks';
import { SaveStatusIndicator } from '../components/SaveStatusIndicator';

function ProjectEditor() {
  const { currentProject } = useProjectStore();
  
  const {
    saveStatus,
    syncStatus,
    lastSaved,
    lastSynced,
    pendingCount,
    saveAndSync,
  } = useProjectPersistence(currentProject);

  return (
    <div>
      <SaveStatusIndicator
        saveStatus={saveStatus}
        syncStatus={syncStatus}
        lastSaved={lastSaved}
        lastSynced={lastSynced}
        pendingCount={pendingCount}
      />
      
      <button onClick={saveAndSync}>
        Save Now
      </button>
    </div>
  );
}
```

### Advanced Usage

```tsx
import { useAutosave, useCloudSync } from '../hooks';

function AdvancedEditor() {
  const { currentProject } = useProjectStore();
  
  // Separate control over autosave and sync
  const autosave = useAutosave(currentProject, {
    enabled: true,
    debounceMs: 5000, // 5 second debounce
    onSave: (project) => {
      console.log('Project saved locally:', project.id);
    },
    onError: (error) => {
      console.error('Autosave failed:', error);
    },
  });

  const cloudSync = useCloudSync({
    enabled: true,
    autoSync: true,
    maxRetries: 5,
    onSyncSuccess: (project) => {
      console.log('Project synced to cloud:', project.id);
    },
    onSyncError: (error, project) => {
      console.error('Sync failed:', error, project.id);
    },
  });

  // Manual operations
  const handleManualSave = async () => {
    await autosave.saveNow();
  };

  const handleManualSync = async () => {
    if (currentProject) {
      await cloudSync.syncNow(currentProject);
    }
  };

  const handleRetryFailed = async () => {
    await cloudSync.retryFailed();
  };

  return (
    <div>
      <div>Save Status: {autosave.saveStatus}</div>
      <div>Sync Status: {cloudSync.syncStatus}</div>
      <div>Pending Syncs: {cloudSync.pendingCount}</div>
      
      <button onClick={handleManualSave}>Save Now</button>
      <button onClick={handleManualSync}>Sync Now</button>
      <button onClick={handleRetryFailed}>Retry Failed</button>
    </div>
  );
}
```

### Loading Autosaves

```tsx
import { useLoadAutosave } from '../hooks';

function ProjectLoader({ projectId }: { projectId: string }) {
  const { autosave, isLoading, error } = useLoadAutosave(projectId);
  const { setProject } = useProjectStore();

  useEffect(() => {
    if (autosave) {
      // Ask user if they want to restore
      const shouldRestore = confirm('Found autosaved version. Restore?');
      if (shouldRestore) {
        setProject(autosave);
      }
    }
  }, [autosave]);

  if (isLoading) return <div>Loading autosave...</div>;
  if (error) return <div>Error loading autosave: {error.message}</div>;
  
  return null;
}
```

### Direct Storage Service Usage

```tsx
import { storageService } from '../services/storage';

// Save project
await storageService.saveProject(project, 'pending');

// Get project
const idbProject = await storageService.getProject(projectId);

// Get all projects
const allProjects = await storageService.getAllProjects();

// Save autosave
await storageService.saveAutosave(projectId, project);

// Get autosaves
const autosaves = await storageService.getAutosaves(projectId);

// Save asset
await storageService.saveAsset(
  assetId,
  blob,
  { filename: 'image.jpg', mimeType: 'image/jpeg', size: 12345 },
  false // not uploaded yet
);

// Get pending assets
const pendingAssets = await storageService.getPendingAssets();

// Mark asset as uploaded
await storageService.markAssetUploaded(assetId, s3Url);

// Get statistics
const stats = await storageService.getStats();
console.log('Projects:', stats.projectCount);
console.log('Autosaves:', stats.autosaveCount);
console.log('Assets:', stats.assetCount);
console.log('Total size:', stats.totalSize);
```

## Database Schema

### Projects Store
```typescript
{
  id: string;              // Primary key
  data: Project;           // Full project object
  lastSaved: Date;         // When it was last saved
  syncStatus: 'synced' | 'pending' | 'conflict';
}
```

### Autosaves Store
```typescript
{
  projectId: string;       // Primary key
  versions: Array<{
    timestamp: Date;
    data: Project;
  }>;                      // Last 10 versions
}
```

### Assets Store
```typescript
{
  id: string;              // Primary key
  blob: Blob;              // Actual file data
  metadata: {
    filename: string;
    mimeType: string;
    size: number;
  };
  uploaded: boolean;       // Whether uploaded to S3
  s3Url?: string;          // S3 URL after upload
}
```

## Features

### Autosave
- ✅ Debounced saves (configurable delay)
- ✅ Maintains last 10 versions
- ✅ Status indicators
- ✅ Manual save trigger
- ✅ Version restoration
- ✅ Automatic cleanup of old versions

### Cloud Sync
- ✅ Automatic sync queue
- ✅ Exponential backoff retry
- ✅ Offline detection
- ✅ Queue persistence
- ✅ Asset upload to S3
- ✅ Presigned URL support
- ✅ Batch processing

### Storage Service
- ✅ IndexedDB wrapper
- ✅ CRUD operations
- ✅ Indexes for performance
- ✅ Transaction support
- ✅ Error handling
- ✅ localStorage fallback
- ✅ Statistics and monitoring

## Error Handling

The storage layer includes comprehensive error handling:

1. **IndexedDB unavailable**: Falls back to localStorage
2. **localStorage unavailable**: Gracefully degrades (no persistence)
3. **Network errors**: Queues for retry with exponential backoff
4. **Quota exceeded**: Logs error and notifies user
5. **Sync failures**: Retries up to 5 times with backoff

## Performance Considerations

- **Debouncing**: Prevents excessive writes during rapid editing
- **Indexes**: Optimizes queries for common operations
- **Batch operations**: Reduces transaction overhead
- **Lazy initialization**: Database opens only when needed
- **Connection pooling**: Reuses database connections

## Browser Support

- ✅ Chrome 24+
- ✅ Firefox 16+
- ✅ Safari 10+
- ✅ Edge 12+
- ⚠️ IE 11 (with localStorage fallback)

## Testing

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage
```

## Troubleshooting

### "QuotaExceededError"
- Clear old autosaves: `storageService.clearAll()`
- Reduce autosave frequency
- Delete unused assets

### "VersionError"
- Clear browser data and reload
- Database schema may have changed

### Sync not working
- Check network connection
- Verify API credentials
- Check browser console for errors
- Try manual sync: `cloudSync.syncNow(project)`

## Future Enhancements

- [ ] Compression for large projects
- [ ] Selective sync (only changed pages)
- [ ] Conflict resolution UI
- [ ] Background sync API support
- [ ] Service worker integration
- [ ] Encrypted storage option
