import { useEffect, useRef, useState, useCallback } from 'react';
import { storageService, StorageFallback } from '../services/storage';
import type { Project } from '../types';

export type SaveStatus = 'saved' | 'saving' | 'error' | 'unsaved';

interface UseAutosaveOptions {
  enabled?: boolean;
  debounceMs?: number;
  onSave?: (project: Project) => void;
  onError?: (error: Error) => void;
}

interface UseAutosaveReturn {
  saveStatus: SaveStatus;
  lastSaved: Date | null;
  saveNow: () => Promise<void>;
  clearAutosaves: () => Promise<void>;
  getAutosaveVersions: () => Promise<Array<{ timestamp: Date; data: Project }> | null>;
  restoreAutosave: (timestamp: Date) => Promise<Project | null>;
}

/**
 * Hook for automatic saving of project state to IndexedDB
 * 
 * Features:
 * - Debounced saves (default 3 seconds)
 * - Maintains last 10 autosave versions
 * - Status indicator (saved, saving, error, unsaved)
 * - Manual save trigger
 * - Fallback to localStorage if IndexedDB unavailable
 * 
 * @param project - The project to autosave
 * @param options - Configuration options
 */
export function useAutosave(
  project: Project | null,
  options: UseAutosaveOptions = {}
): UseAutosaveReturn {
  const {
    enabled = true,
    debounceMs = 3000,
    onSave,
    onError,
  } = options;

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousProjectRef = useRef<string | null>(null);
  const isSavingRef = useRef(false);
  const isIndexedDBSupported = useRef(storageService.isSupported());

  /**
   * Perform the actual save operation
   */
  const performSave = useCallback(async (projectToSave: Project) => {
    if (isSavingRef.current) {
      return;
    }

    isSavingRef.current = true;
    setSaveStatus('saving');

    try {
      if (isIndexedDBSupported.current) {
        // Save to IndexedDB
        await storageService.saveProject(projectToSave, 'pending');
        await storageService.saveAutosave(projectToSave.id, projectToSave);
      } else if (StorageFallback.isAvailable()) {
        // Fallback to localStorage
        StorageFallback.saveProject(projectToSave);
      } else {
        throw new Error('No storage mechanism available');
      }

      const now = new Date();
      setLastSaved(now);
      setSaveStatus('saved');

      // Call success callback
      onSave?.(projectToSave);
    } catch (error) {
      console.error('Autosave failed:', error);
      setSaveStatus('error');
      
      // Call error callback
      onError?.(error instanceof Error ? error : new Error('Unknown autosave error'));
    } finally {
      isSavingRef.current = false;
    }
  }, [onSave, onError]);

  /**
   * Manual save trigger
   */
  const saveNow = useCallback(async () => {
    if (!project) {
      return;
    }

    // Clear any pending debounced save
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    await performSave(project);
  }, [project, performSave]);

  /**
   * Clear all autosaves for the current project
   */
  const clearAutosaves = useCallback(async () => {
    if (!project) {
      return;
    }

    try {
      if (isIndexedDBSupported.current) {
        await storageService.deleteAutosaves(project.id);
      }
    } catch (error) {
      console.error('Failed to clear autosaves:', error);
    }
  }, [project]);

  /**
   * Get all autosave versions for the current project
   */
  const getAutosaveVersions = useCallback(async () => {
    if (!project) {
      return null;
    }

    try {
      if (isIndexedDBSupported.current) {
        const autosave = await storageService.getAutosaves(project.id);
        return autosave?.versions || null;
      }
    } catch (error) {
      console.error('Failed to get autosave versions:', error);
    }

    return null;
  }, [project]);

  /**
   * Restore a specific autosave version
   */
  const restoreAutosave = useCallback(async (timestamp: Date) => {
    if (!project) {
      return null;
    }

    try {
      if (isIndexedDBSupported.current) {
        const autosave = await storageService.getAutosaves(project.id);
        
        if (autosave) {
          const version = autosave.versions.find(
            v => v.timestamp.getTime() === timestamp.getTime()
          );
          
          return version?.data || null;
        }
      }
    } catch (error) {
      console.error('Failed to restore autosave:', error);
    }

    return null;
  }, [project]);

  /**
   * Effect to handle debounced autosave
   */
  useEffect(() => {
    if (!enabled || !project) {
      return;
    }

    // Serialize project to detect changes
    const currentProjectStr = JSON.stringify(project);

    // Skip if project hasn't changed
    if (currentProjectStr === previousProjectRef.current) {
      return;
    }

    previousProjectRef.current = currentProjectStr;

    // Mark as unsaved
    setSaveStatus('unsaved');

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new debounced save
    timeoutRef.current = setTimeout(() => {
      performSave(project);
    }, debounceMs);

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [project, enabled, debounceMs, performSave]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    saveStatus,
    lastSaved,
    saveNow,
    clearAutosaves,
    getAutosaveVersions,
    restoreAutosave,
  };
}

/**
 * Hook to load the latest autosave on mount
 */
export function useLoadAutosave(projectId: string | null): {
  autosave: Project | null;
  isLoading: boolean;
  error: Error | null;
} {
  const [autosave, setAutosave] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!projectId) {
      setIsLoading(false);
      return;
    }

    const loadAutosave = async () => {
      setIsLoading(true);
      setError(null);

      try {
        if (storageService.isSupported()) {
          const latestAutosave = await storageService.getLatestAutosave(projectId);
          setAutosave(latestAutosave || null);
        } else if (StorageFallback.isAvailable()) {
          const project = StorageFallback.getProject(projectId);
          setAutosave(project);
        }
      } catch (err) {
        console.error('Failed to load autosave:', err);
        setError(err instanceof Error ? err : new Error('Failed to load autosave'));
      } finally {
        setIsLoading(false);
      }
    };

    loadAutosave();
  }, [projectId]);

  return { autosave, isLoading, error };
}

/**
 * Hook to get autosave statistics
 */
export function useAutosaveStats() {
  const [stats, setStats] = useState({
    hasAutosaves: false,
    versionCount: 0,
    oldestVersion: null as Date | null,
    newestVersion: null as Date | null,
  });

  const loadStats = useCallback(async (projectId: string) => {
    try {
      if (storageService.isSupported()) {
        const autosave = await storageService.getAutosaves(projectId);
        
        if (autosave && autosave.versions.length > 0) {
          setStats({
            hasAutosaves: true,
            versionCount: autosave.versions.length,
            oldestVersion: autosave.versions[0].timestamp,
            newestVersion: autosave.versions[autosave.versions.length - 1].timestamp,
          });
        } else {
          setStats({
            hasAutosaves: false,
            versionCount: 0,
            oldestVersion: null,
            newestVersion: null,
          });
        }
      }
    } catch (error) {
      console.error('Failed to load autosave stats:', error);
    }
  }, []);

  return { stats, loadStats };
}
