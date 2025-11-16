import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { Project } from '../types';

// Database schema definition
interface ScrapbookDB extends DBSchema {
  projects: {
    key: string;
    value: IDBProject;
    indexes: { 'by-lastSaved': Date };
  };
  autosaves: {
    key: string;
    value: IDBAutosave;
  };
  assets: {
    key: string;
    value: IDBAsset;
  };
}

export interface IDBProject {
  id: string;
  data: Project;
  lastSaved: Date;
  syncStatus: 'synced' | 'pending' | 'conflict';
}

export interface IDBAutosave {
  projectId: string;
  versions: {
    timestamp: Date;
    data: Project;
  }[];
}

export interface IDBAsset {
  id: string;
  blob: Blob;
  metadata: {
    filename: string;
    mimeType: string;
    size: number;
  };
  uploaded: boolean;
  s3Url?: string;
}

export type SyncStatus = 'synced' | 'pending' | 'conflict';

const DB_NAME = 'scrapbook-builder';
const DB_VERSION = 1;

class StorageService {
  private db: IDBPDatabase<ScrapbookDB> | null = null;
  private initPromise: Promise<IDBPDatabase<ScrapbookDB>> | null = null;

  /**
   * Initialize the IndexedDB database
   */
  async init(): Promise<IDBPDatabase<ScrapbookDB>> {
    // Return existing connection if available
    if (this.db) {
      return this.db;
    }

    // Return existing initialization promise if in progress
    if (this.initPromise) {
      return this.initPromise;
    }

    // Create new initialization promise
    this.initPromise = this.initializeDB();
    this.db = await this.initPromise;
    this.initPromise = null;

    return this.db;
  }

  private async initializeDB(): Promise<IDBPDatabase<ScrapbookDB>> {
    try {
      const db = await openDB<ScrapbookDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
          // Create projects object store
          if (!db.objectStoreNames.contains('projects')) {
            const projectStore = db.createObjectStore('projects', { keyPath: 'id' });
            projectStore.createIndex('by-lastSaved', 'lastSaved');
          }

          // Create autosaves object store
          if (!db.objectStoreNames.contains('autosaves')) {
            db.createObjectStore('autosaves', { keyPath: 'projectId' });
          }

          // Create assets object store
          if (!db.objectStoreNames.contains('assets')) {
            db.createObjectStore('assets', { keyPath: 'id' });
          }
        },
      });

      return db;
    } catch (error) {
      console.error('Failed to initialize IndexedDB:', error);
      throw new Error('IndexedDB initialization failed. Your browser may not support IndexedDB.');
    }
  }

  /**
   * Check if IndexedDB is supported
   */
  isSupported(): boolean {
    return 'indexedDB' in window;
  }

  // ==================== Project Operations ====================

  /**
   * Save a project to IndexedDB
   */
  async saveProject(project: Project, syncStatus: SyncStatus = 'pending'): Promise<void> {
    const db = await this.init();
    const idbProject: IDBProject = {
      id: project.id,
      data: project,
      lastSaved: new Date(),
      syncStatus,
    };

    await db.put('projects', idbProject);
  }

  /**
   * Get a project from IndexedDB
   */
  async getProject(projectId: string): Promise<IDBProject | undefined> {
    const db = await this.init();
    return await db.get('projects', projectId);
  }

  /**
   * Get all projects from IndexedDB
   */
  async getAllProjects(): Promise<IDBProject[]> {
    const db = await this.init();
    return await db.getAll('projects');
  }

  /**
   * Delete a project from IndexedDB
   */
  async deleteProject(projectId: string): Promise<void> {
    const db = await this.init();
    await db.delete('projects', projectId);
    
    // Also delete associated autosaves
    await this.deleteAutosaves(projectId);
  }

  /**
   * Update project sync status
   */
  async updateProjectSyncStatus(projectId: string, syncStatus: SyncStatus): Promise<void> {
    const db = await this.init();
    const project = await db.get('projects', projectId);
    
    if (project) {
      project.syncStatus = syncStatus;
      await db.put('projects', project);
    }
  }

  /**
   * Get projects by sync status
   */
  async getProjectsBySyncStatus(syncStatus: SyncStatus): Promise<IDBProject[]> {
    const db = await this.init();
    const allProjects = await db.getAll('projects');
    return allProjects.filter(p => p.syncStatus === syncStatus);
  }

  // ==================== Autosave Operations ====================

  /**
   * Save an autosave version
   */
  async saveAutosave(projectId: string, project: Project): Promise<void> {
    const db = await this.init();
    
    // Get existing autosaves
    let autosave = await db.get('autosaves', projectId);
    
    if (!autosave) {
      autosave = {
        projectId,
        versions: [],
      };
    }

    // Add new version
    autosave.versions.push({
      timestamp: new Date(),
      data: project,
    });

    // Keep only last 10 versions
    if (autosave.versions.length > 10) {
      autosave.versions = autosave.versions.slice(-10);
    }

    await db.put('autosaves', autosave);
  }

  /**
   * Get autosave versions for a project
   */
  async getAutosaves(projectId: string): Promise<IDBAutosave | undefined> {
    const db = await this.init();
    return await db.get('autosaves', projectId);
  }

  /**
   * Get the latest autosave version
   */
  async getLatestAutosave(projectId: string): Promise<Project | undefined> {
    const autosave = await this.getAutosaves(projectId);
    
    if (!autosave || autosave.versions.length === 0) {
      return undefined;
    }

    return autosave.versions[autosave.versions.length - 1].data;
  }

  /**
   * Delete autosaves for a project
   */
  async deleteAutosaves(projectId: string): Promise<void> {
    const db = await this.init();
    await db.delete('autosaves', projectId);
  }

  /**
   * Clear old autosave versions (keep only last N)
   */
  async pruneAutosaves(projectId: string, keepCount: number = 10): Promise<void> {
    const db = await this.init();
    const autosave = await db.get('autosaves', projectId);
    
    if (autosave && autosave.versions.length > keepCount) {
      autosave.versions = autosave.versions.slice(-keepCount);
      await db.put('autosaves', autosave);
    }
  }

  // ==================== Asset Operations ====================

  /**
   * Save an asset to IndexedDB
   */
  async saveAsset(
    id: string,
    blob: Blob,
    metadata: { filename: string; mimeType: string; size: number },
    uploaded: boolean = false,
    s3Url?: string
  ): Promise<void> {
    const db = await this.init();
    const asset: IDBAsset = {
      id,
      blob,
      metadata,
      uploaded,
      s3Url,
    };

    await db.put('assets', asset);
  }

  /**
   * Get an asset from IndexedDB
   */
  async getAsset(assetId: string): Promise<IDBAsset | undefined> {
    const db = await this.init();
    return await db.get('assets', assetId);
  }

  /**
   * Get all assets from IndexedDB
   */
  async getAllAssets(): Promise<IDBAsset[]> {
    const db = await this.init();
    return await db.getAll('assets');
  }

  /**
   * Get assets that haven't been uploaded yet
   */
  async getPendingAssets(): Promise<IDBAsset[]> {
    const db = await this.init();
    const allAssets = await db.getAll('assets');
    return allAssets.filter(asset => !asset.uploaded);
  }

  /**
   * Mark an asset as uploaded
   */
  async markAssetUploaded(assetId: string, s3Url: string): Promise<void> {
    const db = await this.init();
    const asset = await db.get('assets', assetId);
    
    if (asset) {
      asset.uploaded = true;
      asset.s3Url = s3Url;
      await db.put('assets', asset);
    }
  }

  /**
   * Delete an asset from IndexedDB
   */
  async deleteAsset(assetId: string): Promise<void> {
    const db = await this.init();
    await db.delete('assets', assetId);
  }

  /**
   * Delete multiple assets
   */
  async deleteAssets(assetIds: string[]): Promise<void> {
    const db = await this.init();
    const tx = db.transaction('assets', 'readwrite');
    
    await Promise.all([
      ...assetIds.map(id => tx.store.delete(id)),
      tx.done,
    ]);
  }

  // ==================== Utility Operations ====================

  /**
   * Clear all data from IndexedDB
   */
  async clearAll(): Promise<void> {
    const db = await this.init();
    
    await Promise.all([
      db.clear('projects'),
      db.clear('autosaves'),
      db.clear('assets'),
    ]);
  }

  /**
   * Get database statistics
   */
  async getStats(): Promise<{
    projectCount: number;
    autosaveCount: number;
    assetCount: number;
    pendingAssetCount: number;
    totalSize: number;
  }> {
    const db = await this.init();
    
    const [projects, autosaves, assets] = await Promise.all([
      db.getAll('projects'),
      db.getAll('autosaves'),
      db.getAll('assets'),
    ]);

    const pendingAssets = assets.filter(a => !a.uploaded);
    
    // Calculate total size (approximate)
    const totalSize = assets.reduce((sum, asset) => sum + asset.metadata.size, 0);

    return {
      projectCount: projects.length,
      autosaveCount: autosaves.length,
      assetCount: assets.length,
      pendingAssetCount: pendingAssets.length,
      totalSize,
    };
  }

  /**
   * Close the database connection
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

// Export singleton instance
export const storageService = new StorageService();

// Export fallback handlers for browsers without IndexedDB
export class StorageFallback {
  private static readonly STORAGE_KEY_PREFIX = 'scrapbook_';

  static isAvailable(): boolean {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  static saveProject(project: Project): void {
    if (!this.isAvailable()) return;
    
    try {
      const key = `${this.STORAGE_KEY_PREFIX}project_${project.id}`;
      localStorage.setItem(key, JSON.stringify(project));
    } catch (error) {
      console.error('Failed to save project to localStorage:', error);
    }
  }

  static getProject(projectId: string): Project | null {
    if (!this.isAvailable()) return null;
    
    try {
      const key = `${this.STORAGE_KEY_PREFIX}project_${projectId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get project from localStorage:', error);
      return null;
    }
  }

  static deleteProject(projectId: string): void {
    if (!this.isAvailable()) return;
    
    try {
      const key = `${this.STORAGE_KEY_PREFIX}project_${projectId}`;
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to delete project from localStorage:', error);
    }
  }

  static getAllProjects(): Project[] {
    if (!this.isAvailable()) return [];
    
    try {
      const projects: Project[] = [];
      const prefix = `${this.STORAGE_KEY_PREFIX}project_`;
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(prefix)) {
          const data = localStorage.getItem(key);
          if (data) {
            projects.push(JSON.parse(data));
          }
        }
      }
      
      return projects;
    } catch (error) {
      console.error('Failed to get all projects from localStorage:', error);
      return [];
    }
  }
}
