# Storage Hooks Quick Reference

## useProjectPersistence (Recommended)

The easiest way to add autosave and cloud sync to your component.

```tsx
import { useProjectPersistence } from '../hooks';

function MyEditor() {
  const { currentProject } = useProjectStore();
  
  const {
    saveStatus,      // 'saved' | 'saving' | 'error' | 'unsaved'
    syncStatus,      // 'synced' | 'syncing' | 'pending' | 'error' | 'offline'
    lastSaved,       // Date | null
    lastSynced,      // Date | null
    pendingCount,    // number
    saveAndSync,     // () => Promise<void>
  } = useProjectPersistence(currentProject);

  return (
    <div>
      <div>Save: {saveStatus}</div>
      <div>Sync: {syncStatus}</div>
      <button onClick={saveAndSync}>Save Now</button>
    </div>
  );
}
```

## useAutosave

For local autosave only (without cloud sync).

```tsx
import { useAutosave } from '../hooks';

function MyEditor() {
  const { currentProject } = useProjectStore();
  
  const {
    saveStatus,
    lastSaved,
    saveNow,
    clearAutosaves,
    getAutosaveVersions,
    restoreAutosave,
  } = useAutosave(currentProject, {
    enabled: true,
    debounceMs: 3000,
    onSave: (project) => console.log('Saved!'),
    onError: (error) => console.error('Save failed:', error),
  });

  return (
    <div>
      <div>Status: {saveStatus}</div>
      <button onClick={saveNow}>Save Now</button>
    </div>
  );
}
```

## useCloudSync

For cloud synchronization only.

```tsx
import { useCloudSync } from '../hooks';

function MyEditor() {
  const { currentProject } = useProjectStore();
  
  const {
    syncStatus,
    lastSynced,
    pendingCount,
    syncNow,
    queueSync,
    retryFailed,
  } = useCloudSync({
    enabled: true,
    autoSync: true,
    maxRetries: 5,
    onSyncSuccess: (project) => console.log('Synced!'),
    onSyncError: (error, project) => console.error('Sync failed:', error),
  });

  // Queue a project for sync
  const handleSave = () => {
    if (currentProject) {
      queueSync(currentProject);
    }
  };

  return (
    <div>
      <div>Status: {syncStatus}</div>
      <div>Pending: {pendingCount}</div>
      <button onClick={handleSave}>Queue Sync</button>
      <button onClick={() => syncNow(currentProject!)}>Sync Now</button>
      {syncStatus === 'error' && (
        <button onClick={retryFailed}>Retry Failed</button>
      )}
    </div>
  );
}
```

## useLoadAutosave

Load the latest autosave when component mounts.

```tsx
import { useLoadAutosave } from '../hooks';

function ProjectLoader({ projectId }: { projectId: string }) {
  const { autosave, isLoading, error } = useLoadAutosave(projectId);
  const { setProject } = useProjectStore();

  useEffect(() => {
    if (autosave && !isLoading) {
      const shouldRestore = confirm('Restore autosaved version?');
      if (shouldRestore) {
        setProject(autosave);
      }
    }
  }, [autosave, isLoading]);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  
  return null;
}
```

## SaveStatusIndicator Component

Visual indicator for save and sync status.

```tsx
import { SaveStatusIndicator } from '../components/SaveStatusIndicator';
import { useProjectPersistence } from '../hooks';

function Toolbar() {
  const { currentProject } = useProjectStore();
  const persistence = useProjectPersistence(currentProject);

  return (
    <div className="toolbar">
      <SaveStatusIndicator
        saveStatus={persistence.saveStatus}
        syncStatus={persistence.syncStatus}
        lastSaved={persistence.lastSaved}
        lastSynced={persistence.lastSynced}
        pendingCount={persistence.pendingCount}
      />
    </div>
  );
}
```

## Direct Storage Service Usage

For advanced use cases, use the storage service directly.

```tsx
import { storageService } from '../services/storage';

// Save project
await storageService.saveProject(project, 'pending');

// Get project
const idbProject = await storageService.getProject(projectId);

// Save autosave
await storageService.saveAutosave(projectId, project);

// Get autosaves
const autosaves = await storageService.getAutosaves(projectId);

// Get stats
const stats = await storageService.getStats();
console.log('Projects:', stats.projectCount);
```

## Status Values

### SaveStatus
- `'saved'` - Successfully saved locally
- `'saving'` - Save in progress
- `'error'` - Save failed
- `'unsaved'` - Has unsaved changes

### SyncStatus
- `'synced'` - Successfully synced to cloud
- `'syncing'` - Sync in progress
- `'pending'` - Queued for sync
- `'error'` - Sync failed
- `'offline'` - No internet connection

## Common Patterns

### Pattern 1: Basic Editor with Autosave
```tsx
function Editor() {
  const { currentProject } = useProjectStore();
  const { saveStatus } = useAutosave(currentProject);
  
  return <div>Status: {saveStatus}</div>;
}
```

### Pattern 2: Editor with Full Persistence
```tsx
function Editor() {
  const { currentProject } = useProjectStore();
  const persistence = useProjectPersistence(currentProject);
  
  return (
    <SaveStatusIndicator
      saveStatus={persistence.saveStatus}
      syncStatus={persistence.syncStatus}
      lastSaved={persistence.lastSaved}
      lastSynced={persistence.lastSynced}
      pendingCount={persistence.pendingCount}
    />
  );
}
```

### Pattern 3: Manual Save Button
```tsx
function Editor() {
  const { currentProject } = useProjectStore();
  const { saveAndSync, saveStatus } = useProjectPersistence(currentProject);
  
  return (
    <button 
      onClick={saveAndSync}
      disabled={saveStatus === 'saving'}
    >
      {saveStatus === 'saving' ? 'Saving...' : 'Save'}
    </button>
  );
}
```

### Pattern 4: Restore Autosave on Load
```tsx
function ProjectPage({ projectId }: { projectId: string }) {
  const { autosave } = useLoadAutosave(projectId);
  const { setProject } = useProjectStore();
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    if (autosave && !restored) {
      if (confirm('Found autosaved version. Restore?')) {
        setProject(autosave);
      }
      setRestored(true);
    }
  }, [autosave, restored]);

  return <Editor />;
}
```

### Pattern 5: Show Sync Errors
```tsx
function Editor() {
  const { currentProject } = useProjectStore();
  const { syncStatus, retryFailed } = useProjectPersistence(currentProject);
  
  return (
    <div>
      {syncStatus === 'error' && (
        <div className="error">
          Sync failed. <button onClick={retryFailed}>Retry</button>
        </div>
      )}
    </div>
  );
}
```

## Tips

1. **Use `useProjectPersistence`** for most cases - it handles both autosave and sync
2. **Debounce is automatic** - no need to manually debounce project updates
3. **Offline support** - sync queue persists and retries when online
4. **Error handling** - use callbacks to show user-friendly error messages
5. **Manual saves** - call `saveNow()` or `saveAndSync()` for explicit saves
6. **Version history** - access autosave versions for undo/recovery features
