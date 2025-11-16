import React from 'react';
import type { SaveStatus } from '../hooks/useAutosave';
import type { SyncStatus } from '../hooks/useCloudSync';

interface SaveStatusIndicatorProps {
  saveStatus: SaveStatus;
  syncStatus: SyncStatus;
  lastSaved: Date | null;
  lastSynced: Date | null;
  pendingCount?: number;
}

/**
 * Component to display save and sync status
 * Shows both local autosave status and cloud sync status
 */
export const SaveStatusIndicator: React.FC<SaveStatusIndicatorProps> = ({
  saveStatus,
  syncStatus,
  lastSaved,
  lastSynced,
  pendingCount = 0,
}) => {
  const formatTime = (date: Date | null): string => {
    if (!date) return 'Never';
    
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    
    return date.toLocaleDateString();
  };

  const getSaveStatusInfo = () => {
    switch (saveStatus) {
      case 'saved':
        return {
          icon: '✓',
          text: 'Saved locally',
          color: 'text-green-600',
          bgColor: 'bg-green-50',
        };
      case 'saving':
        return {
          icon: '⟳',
          text: 'Saving...',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          animate: true,
        };
      case 'error':
        return {
          icon: '⚠',
          text: 'Save failed',
          color: 'text-red-600',
          bgColor: 'bg-red-50',
        };
      case 'unsaved':
        return {
          icon: '○',
          text: 'Unsaved changes',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
        };
    }
  };

  const getSyncStatusInfo = () => {
    switch (syncStatus) {
      case 'synced':
        return {
          icon: '☁',
          text: 'Synced',
          color: 'text-green-600',
          bgColor: 'bg-green-50',
        };
      case 'syncing':
        return {
          icon: '⟳',
          text: 'Syncing...',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          animate: true,
        };
      case 'pending':
        return {
          icon: '⏱',
          text: `Sync pending${pendingCount > 0 ? ` (${pendingCount})` : ''}`,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
        };
      case 'error':
        return {
          icon: '⚠',
          text: 'Sync failed',
          color: 'text-red-600',
          bgColor: 'bg-red-50',
        };
      case 'offline':
        return {
          icon: '⊗',
          text: 'Offline',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
        };
    }
  };

  const saveInfo = getSaveStatusInfo();
  const syncInfo = getSyncStatusInfo();

  return (
    <div className="flex items-center gap-3 text-sm">
      {/* Local Save Status */}
      <div
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${saveInfo.bgColor}`}
        title={`Last saved: ${formatTime(lastSaved)}`}
      >
        <span
          className={`${saveInfo.color} ${saveInfo.animate ? 'animate-spin' : ''}`}
        >
          {saveInfo.icon}
        </span>
        <span className={saveInfo.color}>{saveInfo.text}</span>
      </div>

      {/* Cloud Sync Status */}
      <div
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${syncInfo.bgColor}`}
        title={`Last synced: ${formatTime(lastSynced)}`}
      >
        <span
          className={`${syncInfo.color} ${syncInfo.animate ? 'animate-spin' : ''}`}
        >
          {syncInfo.icon}
        </span>
        <span className={syncInfo.color}>{syncInfo.text}</span>
      </div>
    </div>
  );
};

export default SaveStatusIndicator;
