import { useCallback } from 'react';
import { useAutosave } from './useAutosave';
import { useCloudSync } from './useCloudSync';
import type { Project } from '../types';

interface UseProjectPersistenceOptions {
  enableAutosave?: boolean;
  enableCloudSync?: boolean;
  autosaveDebounceMs?: number;
  onSaveSuccess?: (project: Project) => void;
  onSaveError?: (error: Error) => void;
  onSyncSuccess?: (project: Project) => void;
  onSyncError?: (error: Error, project: Project) => void;
}

/**
 * Combined hook for project persistence
 * Handles both local autosave and cloud sync
 * 
 * Usage:
 * ```tsx
 * const { saveStatus, syncStatus, saveNow, syncNow } = useProjectPersistence(project);
 * ```
 */
export function useProjectPersistence(
  project: Project | null,
  options: UseProjectPersistenceOptions = {}
) {
  const {
    enableAutosave = true,
    enableCloudSync = true,
    autosaveDebounceMs = 3000,
    onSaveSuccess,
    onSaveError,
    onSyncSuccess,
    onSyncError,
  } = options;

  // Local autosave
  const autosave = useAutosave(project, {
    enabled: enableAutosave,
    debounceMs: autosaveDebounceMs,
    onSave: (savedProject) => {
      onSaveSuccess?.(savedProject);
      
      // Queue cloud sync after successful local save
      if (enableCloudSync) {
        cloudSync.queueSync(savedProject);
      }
    },
    onError: onSaveError,
  });

  // Cloud sync
  const cloudSync = useCloudSync({
    enabled: enableCloudSync,
    autoSync: true,
    onSyncSuccess,
    onSyncError,
  });

  // Manual save (both local and cloud)
  const saveAndSync = useCallback(async () => {
    if (!project) {
      return;
    }

    try {
      // Save locally first
      await autosave.saveNow();
      
      // Then sync to cloud
      if (enableCloudSync) {
        await cloudSync.syncNow(project);
      }
    } catch (error) {
      console.error('Failed to save and sync:', error);
      throw error;
    }
  }, [project, autosave, cloudSync, enableCloudSync]);

  return {
    // Status
    saveStatus: autosave.saveStatus,
    syncStatus: cloudSync.syncStatus,
    lastSaved: autosave.lastSaved,
    lastSynced: cloudSync.lastSynced,
    pendingCount: cloudSync.pendingCount,
    
    // Actions
    saveNow: autosave.saveNow,
    syncNow: cloudSync.syncNow,
    saveAndSync,
    queueSync: cloudSync.queueSync,
    clearQueue: cloudSync.clearQueue,
    retryFailed: cloudSync.retryFailed,
    
    // Autosave specific
    clearAutosaves: autosave.clearAutosaves,
    getAutosaveVersions: autosave.getAutosaveVersions,
    restoreAutosave: autosave.restoreAutosave,
  };
}
