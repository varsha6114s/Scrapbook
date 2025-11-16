import React, { useRef, useState, useCallback } from 'react';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { Toast } from '../ui/Toast';
import { apiClient } from '../../services/api';
import type { Asset } from '../../types/api';

interface AssetUploadProps {
  projectId?: string;
  onUploadComplete?: (assets: Asset[]) => void;
  onUploadError?: (error: string) => void;
  maxFileSize?: number; // in MB
  acceptedTypes?: string[];
}

interface UploadProgress {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
  estimatedTimeRemaining?: number;
  asset?: Asset;
}

const DEFAULT_MAX_SIZE_MB = 25; // 25MB for images
const DEFAULT_ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);
  return `${minutes}m ${remainingSeconds}s`;
};

export const AssetUpload: React.FC<AssetUploadProps> = ({
  projectId,
  onUploadComplete,
  onUploadError,
  maxFileSize = DEFAULT_MAX_SIZE_MB,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploads, setUploads] = useState<Map<string, UploadProgress>>(new Map());
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!acceptedTypes.includes(file.type)) {
      return `File type ${file.type} is not supported`;
    }

    // Check file size
    const maxSizeBytes = maxFileSize * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `File size exceeds ${maxFileSize}MB limit`;
    }

    return null;
  };

  const uploadFile = async (file: File): Promise<void> => {
    const fileId = `${file.name}-${Date.now()}`;
    const startTime = Date.now();

    // Initialize upload progress
    setUploads((prev) => {
      const newMap = new Map(prev);
      newMap.set(fileId, {
        file,
        progress: 0,
        status: 'uploading',
      });
      return newMap;
    });

    try {
      // Simulate progress updates (since we can't track actual upload progress easily)
      const progressInterval = setInterval(() => {
        setUploads((prev) => {
          const newMap = new Map(prev);
          const current = newMap.get(fileId);
          if (current && current.progress < 90) {
            const elapsed = (Date.now() - startTime) / 1000;
            const estimatedTotal = (elapsed / current.progress) * 100;
            const remaining = Math.max(0, estimatedTotal - elapsed);

            newMap.set(fileId, {
              ...current,
              progress: Math.min(90, current.progress + 10),
              estimatedTimeRemaining: remaining,
            });
          }
          return newMap;
        });
      }, 500);

      // Upload the file
      const response = await apiClient.uploadAsset(file, projectId);

      clearInterval(progressInterval);

      // Mark as completed
      setUploads((prev) => {
        const newMap = new Map(prev);
        newMap.set(fileId, {
          file,
          progress: 100,
          status: 'completed',
          asset: response.asset,
        });
        return newMap;
      });

      return response.asset;
    } catch (error) {
      const errorMessage = apiClient.handleError(error);

      setUploads((prev) => {
        const newMap = new Map(prev);
        newMap.set(fileId, {
          file,
          progress: 0,
          status: 'error',
          error: errorMessage,
        });
        return newMap;
      });

      throw new Error(errorMessage);
    }
  };

  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);

    // Validate all files first
    const validationErrors: string[] = [];
    const validFiles: File[] = [];

    fileArray.forEach((file) => {
      const error = validateFile(file);
      if (error) {
        validationErrors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);
      }
    });

    // Show validation errors
    if (validationErrors.length > 0) {
      setToast({
        message: validationErrors.join('\n'),
        type: 'error',
      });
      if (onUploadError) {
        onUploadError(validationErrors.join('\n'));
      }
    }

    // Upload valid files
    if (validFiles.length > 0) {
      try {
        const uploadPromises = validFiles.map((file) => uploadFile(file));
        const uploadedAssets = await Promise.all(uploadPromises);

        setToast({
          message: `Successfully uploaded ${uploadedAssets.length} file(s)`,
          type: 'success',
        });

        if (onUploadComplete) {
          onUploadComplete(uploadedAssets.filter((a): a is Asset => a !== undefined));
        }

        // Clear completed uploads after 3 seconds
        setTimeout(() => {
          setUploads(new Map());
        }, 3000);
      } catch (error) {
        // Individual errors are already handled in uploadFile
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [projectId, onUploadComplete, onUploadError]
  );

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const uploadArray = Array.from(uploads.values());
  const hasActiveUploads = uploadArray.some((u) => u.status === 'uploading');

  return (
    <div className="space-y-4">
      {/* Upload Button */}
      <div className="flex gap-2">
        <Button
          onClick={openFilePicker}
          disabled={hasActiveUploads}
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          }
        >
          Upload Files
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedTypes.join(',')}
          onChange={handleFileInputChange}
          className="hidden"
        />
      </div>

      {/* Drag and Drop Zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-xl p-8
          transition-all duration-200
          ${
            isDragging
              ? 'border-primary-500 bg-primary-50/50 scale-[1.02]'
              : 'border-gray-300 bg-white/20 hover:bg-white/30'
          }
          backdrop-blur-md
          cursor-pointer
        `}
        onClick={openFilePicker}
      >
        <div className="flex flex-col items-center justify-center text-center space-y-3">
          <div
            className={`
            p-4 rounded-full
            transition-colors duration-200
            ${isDragging ? 'bg-primary-100' : 'bg-gray-100'}
          `}
          >
            <svg
              className={`w-12 h-12 ${isDragging ? 'text-primary-500' : 'text-gray-400'}`}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-medium text-gray-700">
              {isDragging ? 'Drop files here' : 'Drag and drop files here'}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              or click to browse (max {maxFileSize}MB per file)
            </p>
          </div>
          <p className="text-xs text-gray-400">
            Supported: JPEG, PNG, GIF, WebP, MP4, WebM, MOV
          </p>
        </div>
      </div>

      {/* Upload Progress */}
      {uploadArray.length > 0 && (
        <div className="space-y-2">
          {uploadArray.map((upload, index) => (
            <div
              key={`${upload.file.name}-${index}`}
              className="bg-white/40 backdrop-blur-md border border-white/30 rounded-lg p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {upload.file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(upload.file.size)}
                  </p>
                </div>
                <div className="ml-4">
                  {upload.status === 'uploading' && (
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <span>{upload.progress}%</span>
                      {upload.estimatedTimeRemaining && upload.estimatedTimeRemaining > 0 && (
                        <span>· {formatTime(upload.estimatedTimeRemaining)}</span>
                      )}
                    </div>
                  )}
                  {upload.status === 'completed' && (
                    <div className="flex items-center gap-1 text-green-600">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="text-xs">Complete</span>
                    </div>
                  )}
                  {upload.status === 'error' && (
                    <div className="flex items-center gap-1 text-red-600">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="text-xs">Failed</span>
                    </div>
                  )}
                </div>
              </div>

              {upload.status === 'uploading' && (
                <ProgressBar progress={upload.progress} size="sm" />
              )}

              {upload.status === 'error' && upload.error && (
                <p className="text-xs text-red-600 mt-2">{upload.error}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
