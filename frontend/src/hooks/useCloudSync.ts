import { useEffect, useRef, useState, useCallback } from 'react';
import { storageService } from '../services/storage';
import { apiClient } from '../services/api';
import type { Project } from '../types';

export type SyncStatus = 'synced' | 'syncing' | 'pending' | 'error' | 'offline';

interface SyncQueueItem {
  projectId: string;
  project: Project;
  retryCount: number;
  lastAttempt: Date | null;
}

interface UseCloudSyncOptions {
  enabled?: boolean;
  autoSync?: boolean;
  syncIntervalMs?: number;
  maxRetries?: number;
  onSyncSuccess?: (project: Project) => void;
  onSyncError?: (error: Error, project: Project) => void;
}

interface UseCloudSyncReturn {
  syncStatus: SyncStatus;
  lastSynced: Date | null;
  pendingCount: number;
  syncNow: (project: Project) => Promise<void>;
  queueSync: (project: Project) => void;
  clearQueue: () => void;
  retryFailed: () => Promise<void>;
}

/**
 * Hook for cloud synchronization of projects
 * 
 * Features:
 * - Automatic sync queue management
 * - Exponential backoff retry on failure
 * - Upload project JSON to backend
 * - Upload new assets to S3 using presigned URLs
 * - Sync status tracking (synced, syncing, pending, error, offline)
 * - Offline detection and queue persistence
 * 
 * @param options - Configuration options
 */
export function useCloudSync(options: UseCloudSyncOptions = {}): UseCloudSyncReturn {
  const {
    enabled = true,
    autoSync = true,
    syncIntervalMs = 10000, // Check queue every 10 seconds
    maxRetries = 5,
    onSyncSuccess,
    onSyncError,
  } = options;

  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced');
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [pendingCount, setPendingCount] = useState(0);

  const syncQueueRef = useRef<Map<string, SyncQueueItem>>(new Map());
  const isSyncingRef = useRef(false);
  const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isOnlineRef = useRef(navigator.onLine);

  /**
   * Calculate exponential backoff delay
   */
  const getBackoffDelay = useCallback((retryCount: number): number => {
    // Exponential backoff: 1s, 2s, 4s, 8s, 16s
    const baseDelay = 1000;
    const maxDelay = 30000; // Cap at 30 seconds
    const delay = Math.min(baseDelay * Math.pow(2, retryCount), maxDelay);
    
    // Add jitter to prevent thundering herd
    const jitter = Math.random() * 1000;
    
    return delay + jitter;
  }, []);

  /**
   * Upload assets to S3 using presigned URLs
   */
  const uploadAssets = useCallback(async (project: Project): Promise<void> => {
    // Get all assets that need uploading
    const pendingAssets = await storageService.getPendingAssets();
    
    // Filter assets used in this project
    const projectAssetIds = new Set<string>();
    project.pages.forEach(page => {
      page.elements.forEach(element => {
        if ('assetId' in element.properties) {
          projectAssetIds.add(element.properties.assetId);
        }
      });
    });

    const assetsToUpload = pendingAssets.filter(asset => 
      projectAssetIds.has(asset.id)
    );

    // Upload each asset
    for (const asset of assetsToUpload) {
      try {
        // Get presigned URL
        const { uploadUrl, s3Key } = await apiClient.getPresignedUrl({
          filename: asset.metadata.filename,
          mimeType: asset.metadata.mimeType,
          sizeBytes: asset.metadata.size,
        });

        // Upload to S3
        const file = new File([asset.blob], asset.metadata.filename, {
          type: asset.metadata.mimeType,
        });
        await apiClient.uploadToS3(uploadUrl, file);

        // Construct S3 URL (you may need to adjust this based on your S3 bucket configuration)
        const s3Url = `https://${import.meta.env.VITE_S3_BUCKET}.s3.amazonaws.com/${s3Key}`;

        // Mark as uploaded in IndexedDB
        await storageService.markAssetUploaded(asset.id, s3Url);
      } catch (error) {
        console.error(`Failed to upload asset ${asset.id}:`, error);
        // Continue with other assets even if one fails
      }
    }
  }, []);

  /**
   * Sync a single project to the cloud
   */
  const syncProject = useCallback(async (project: Project): Promise<void> => {
    try {
      // Upload any pending assets first
      await uploadAssets(project);

      // Update or create project on backend
      try {
        // Try to update existing project
        await apiClient.updateProject(project.id, {
          title: project.title,
          description: project.description,
          tags: project.tags,
          pages: project.pages,
          coverImageUrl: project.coverImageUrl,
        });
      } catch (error) {
        // If project doesn't exist, create it
        if (apiClient.handleError(error).includes('not found')) {
          await apiClient.createProject({
            title: project.title,
            description: project.description,
            tags: project.tags,
          });
        } else {
          throw error;
        }
      }

      // Update sync status in IndexedDB
      await storageService.updateProjectSyncStatus(project.id, 'synced');

      // Update last synced timestamp
      const now = new Date();
      setLastSynced(now);

      // Call success callback
      onSyncSuccess?.(project);
    } catch (error) {
      console.error('Failed to sync project:', error);
      
      // Update sync status in IndexedDB
      await storageService.updateProjectSyncStatus(project.id, 'pending');
      
      // Call error callback
      onSyncError?.(
        error instanceof Error ? error : new Error('Unknown sync error'),
        project
      );
      
      throw error;
    }
  }, [uploadAssets, onSyncSuccess, onSyncError]);

  /**
   * Process the sync queue
   */
  const processQueue = useCallback(async () => {
    if (isSyncingRef.current || !isOnlineRef.current || !enabled) {
      return;
    }

    const queue = syncQueueRef.current;
    if (queue.size === 0) {
      setSyncStatus('synced');
      setPendingCount(0);
      return;
    }

    isSyncingRef.current = true;
    setSyncStatus('syncing');

    const itemsToSync: SyncQueueItem[] = [];
    const now = new Date();

    // Find items ready to sync (considering backoff delays)
    for (const item of queue.values()) {
      if (item.retryCount >= maxRetries) {
        // Max retries reached, mark as error
        setSyncStatus('error');
        continue;
      }

      if (item.lastAttempt) {
        const backoffDelay = getBackoffDelay(item.retryCount);
        const nextAttemptTime = new Date(item.lastAttempt.getTime() + backoffDelay);
        
        if (now < nextAttemptTime) {
          // Not ready yet, skip
          continue;
        }
      }

      itemsToSync.push(item);
    }

    // Sync items
    for (const item of itemsToSync) {
      try {
        await syncProject(item.project);
        
        // Success - remove from queue
        queue.delete(item.projectId);
      } catch (error) {
        // Failure - update retry count and last attempt
        item.retryCount++;
        item.lastAttempt = now;
        queue.set(item.projectId, item);
      }
    }

    // Update pending count
    setPendingCount(queue.size);

    // Update status
    if (queue.size === 0) {
      setSyncStatus('synced');
    } else {
      // Check if any items have reached max retries
      const hasErrors = Array.from(queue.values()).some(
        item => item.retryCount >= maxRetries
      );
      setSyncStatus(hasErrors ? 'error' : 'pending');
    }

    isSyncingRef.current = false;
  }, [enabled, maxRetries, getBackoffDelay, syncProject]);

  /**
   * Add a project to the sync queue
   */
  const queueSync = useCallback((project: Project) => {
    if (!enabled) {
      return;
    }

    const queue = syncQueueRef.current;
    const existing = queue.get(project.id);

    if (existing) {
      // Update existing item with latest project data
      existing.project = project;
      queue.set(project.id, existing);
    } else {
      // Add new item
      queue.set(project.id, {
        projectId: project.id,
        project,
        retryCount: 0,
        lastAttempt: null,
      });
    }

    setPendingCount(queue.size);
    setSyncStatus('pending');

    // Trigger immediate sync if auto-sync is enabled
    if (autoSync) {
      processQueue();
    }
  }, [enabled, autoSync, processQueue]);

  /**
   * Sync immediately (bypass queue)
   */
  const syncNow = useCallback(async (project: Project) => {
    if (!enabled || !isOnlineRef.current) {
      throw new Error('Cannot sync: offline or disabled');
    }

    setSyncStatus('syncing');

    try {
      await syncProject(project);
      
      // Remove from queue if present
      syncQueueRef.current.delete(project.id);
      setPendingCount(syncQueueRef.current.size);
      
      setSyncStatus(syncQueueRef.current.size > 0 ? 'pending' : 'synced');
    } catch (error) {
      setSyncStatus('error');
      throw error;
    }
  }, [enabled, syncProject]);

  /**
   * Clear the sync queue
   */
  const clearQueue = useCallback(() => {
    syncQueueRef.current.clear();
    setPendingCount(0);
    setSyncStatus('synced');
  }, []);

  /**
   * Retry all failed syncs
   */
  const retryFailed = useCallback(async () => {
    // Reset retry counts for all items
    for (const item of syncQueueRef.current.values()) {
      item.retryCount = 0;
      item.lastAttempt = null;
    }

    // Process queue
    await processQueue();
  }, [processQueue]);

  /**
   * Handle online/offline events
   */
  useEffect(() => {
    const handleOnline = () => {
      isOnlineRef.current = true;
      setSyncStatus(syncQueueRef.current.size > 0 ? 'pending' : 'synced');
      
      // Trigger sync when coming back online
      if (autoSync) {
        processQueue();
      }
    };

    const handleOffline = () => {
      isOnlineRef.current = false;
      setSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [autoSync, processQueue]);

  /**
   * Set up periodic queue processing
   */
  useEffect(() => {
    if (!enabled || !autoSync) {
      return;
    }

    syncIntervalRef.current = setInterval(() => {
      processQueue();
    }, syncIntervalMs);

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [enabled, autoSync, syncIntervalMs, processQueue]);

  /**
   * Load pending projects from IndexedDB on mount
   */
  useEffect(() => {
    const loadPendingProjects = async () => {
      try {
        const pendingProjects = await storageService.getProjectsBySyncStatus('pending');
        
        for (const idbProject of pendingProjects) {
          queueSync(idbProject.data);
        }
      } catch (error) {
        console.error('Failed to load pending projects:', error);
      }
    };

    if (enabled) {
      loadPendingProjects();
    }
  }, [enabled]); // Only run on mount

  return {
    syncStatus,
    lastSynced,
    pendingCount,
    syncNow,
    queueSync,
    clearQueue,
    retryFailed,
  };
}

/**
 * Hook to sync a project whenever it changes
 */
export function useAutoCloudSync(
  project: Project | null,
  options: UseCloudSyncOptions = {}
) {
  const cloudSync = useCloudSync(options);
  const previousProjectRef = useRef<string | null>(null);

  useEffect(() => {
    if (!project) {
      return;
    }

    // Serialize project to detect changes
    const currentProjectStr = JSON.stringify(project);

    // Skip if project hasn't changed
    if (currentProjectStr === previousProjectRef.current) {
      return;
    }

    previousProjectRef.current = currentProjectStr;

    // Queue sync
    cloudSync.queueSync(project);
  }, [project, cloudSync]);

  return cloudSync;
}

/**
 * Hook to get sync statistics
 */
export function useSyncStats() {
  const [stats, setStats] = useState({
    totalProjects: 0,
    syncedProjects: 0,
    pendingProjects: 0,
    conflictProjects: 0,
  });

  const loadStats = useCallback(async () => {
    try {
      if (storageService.isSupported()) {
        const [synced, pending, conflicts] = await Promise.all([
          storageService.getProjectsBySyncStatus('synced'),
          storageService.getProjectsBySyncStatus('pending'),
          storageService.getProjectsBySyncStatus('conflict'),
        ]);

        setStats({
          totalProjects: synced.length + pending.length + conflicts.length,
          syncedProjects: synced.length,
          pendingProjects: pending.length,
          conflictProjects: conflicts.length,
        });
      }
    } catch (error) {
      console.error('Failed to load sync stats:', error);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return { stats, loadStats };
}
