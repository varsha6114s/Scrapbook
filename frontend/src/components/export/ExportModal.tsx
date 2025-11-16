import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { apiClient } from '../../services/api';
import { exportPageToPng, exportAllPagesToPng, downloadBlob } from '../../utils/exportCanvas';
import type { Project } from '../../types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
}

type ExportFormat = 'pdf' | 'zip' | 'mp4' | 'png';

interface ExportOptions {
  // PDF options
  pdfQuality?: 'standard' | 'high';
  pdfPageRange?: { start: number; end: number };
  
  // MP4 options
  mp4Resolution?: '720p' | '1080p' | '4k';
  mp4Fps?: 30 | 60;
  mp4IncludeAudio?: boolean;
  
  // PNG options
  pngScale?: number;
  pngPageId?: string;
  pngExportAll?: boolean;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  project,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf');
  const [options, setOptions] = useState<ExportOptions>({
    pdfQuality: 'standard',
    pdfPageRange: { start: 1, end: project.pages.length },
    mp4Resolution: '1080p',
    mp4Fps: 30,
    mp4IncludeAudio: false,
    pngScale: 2,
    pngPageId: project.pages[0]?.id,
    pngExportAll: false,
  });
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [estimatedTime, setEstimatedTime] = useState<number | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setProgress(0);
    setError(null);
    setDownloadUrl(null);

    try {
      let response;
      
      switch (selectedFormat) {
        case 'pdf':
          response = await apiClient.exportPdf({
            projectId: project.id,
            quality: options.pdfQuality,
            pageRange: options.pdfPageRange,
          });
          break;
          
        case 'zip':
          response = await apiClient.exportZip({
            projectId: project.id,
          });
          break;
          
        case 'mp4':
          response = await apiClient.exportMp4({
            projectId: project.id,
            resolution: options.mp4Resolution,
            fps: options.mp4Fps,
            includeAudio: options.mp4IncludeAudio,
          });
          break;
          
        case 'png':
          if (options.pngExportAll) {
            // Export all pages - handle client-side
            await handlePngExportAll();
            return;
          } else {
            // Single page export - handle client-side
            const page = project.pages.find(p => p.id === options.pngPageId);
            if (!page) {
              throw new Error('Page not found');
            }
            
            setProgress(50);
            const blob = await exportPageToPng(page, options.pngScale);
            setProgress(75);
            
            const pageIndex = project.pages.findIndex(p => p.id === options.pngPageId);
            const filename = `${project.title}-page-${pageIndex + 1}.png`;
            downloadBlob(blob, filename);
            
            setProgress(100);
            setDownloadUrl('client-side-export'); // Flag for success message
            setIsExporting(false);
            return;
          }
          break;
      }

      if (response) {
        setDownloadUrl(response.downloadUrl);
        setProgress(100);
      }
    } catch (err) {
      setError(apiClient.handleError(err));
    } finally {
      setIsExporting(false);
    }
  };

  const handlePngExportAll = async () => {
    try {
      setProgress(0);
      
      await exportAllPagesToPng(
        project.pages,
        project.title,
        options.pngScale,
        (current, total) => {
          setProgress((current / total) * 100);
        }
      );
      
      setProgress(100);
      setDownloadUrl('client-side-export'); // Flag for success message
    } catch (err) {
      setError('Failed to export pages. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownload = () => {
    if (downloadUrl) {
      // For client-side exports, files are already downloaded
      if (downloadUrl === 'client-side-export') {
        onClose();
      } else {
        // For server-side exports, open the download URL
        window.open(downloadUrl, '_blank');
        onClose();
      }
    }
  };

  const resetModal = () => {
    setProgress(0);
    setDownloadUrl(null);
    setError(null);
    setIsExporting(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const getEstimatedTime = (): string => {
    if (estimatedTime === null) return 'Calculating...';
    if (estimatedTime < 60) return `~${estimatedTime}s`;
    return `~${Math.ceil(estimatedTime / 60)}m`;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Export Scrapbook"
      size="lg"
      closeOnOverlayClick={!isExporting}
    >
      <div className="space-y-6">
        {/* Format Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Export Format
          </label>
          <div className="grid grid-cols-2 gap-3">
            {(['pdf', 'zip', 'mp4', 'png'] as ExportFormat[]).map((format) => (
              <button
                key={format}
                onClick={() => setSelectedFormat(format)}
                disabled={isExporting}
                className={`
                  p-4 rounded-lg border-2 transition-all duration-200
                  ${
                    selectedFormat === format
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }
                  ${isExporting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl">
                    {format === 'pdf' && '📄'}
                    {format === 'zip' && '📦'}
                    {format === 'mp4' && '🎬'}
                    {format === 'png' && '🖼️'}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-gray-800 uppercase">
                      {format}
                    </div>
                    <div className="text-xs text-gray-500">
                      {format === 'pdf' && 'Multi-page document'}
                      {format === 'zip' && 'Project archive'}
                      {format === 'mp4' && 'Video with animations'}
                      {format === 'png' && 'High-res images'}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Format-specific Options */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-4">
          {selectedFormat === 'pdf' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quality
                </label>
                <select
                  value={options.pdfQuality}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      pdfQuality: e.target.value as 'standard' | 'high',
                    })
                  }
                  disabled={isExporting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="standard">Standard (300 DPI)</option>
                  <option value="high">High (600 DPI)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Page Range
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={project.pages.length}
                    value={options.pdfPageRange?.start}
                    onChange={(e) =>
                      setOptions({
                        ...options,
                        pdfPageRange: {
                          start: parseInt(e.target.value),
                          end: options.pdfPageRange?.end || project.pages.length,
                        },
                      })
                    }
                    disabled={isExporting}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <span className="text-gray-500">to</span>
                  <input
                    type="number"
                    min={1}
                    max={project.pages.length}
                    value={options.pdfPageRange?.end}
                    onChange={(e) =>
                      setOptions({
                        ...options,
                        pdfPageRange: {
                          start: options.pdfPageRange?.start || 1,
                          end: parseInt(e.target.value),
                        },
                      })
                    }
                    disabled={isExporting}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <span className="text-gray-500 text-sm">
                    (of {project.pages.length})
                  </span>
                </div>
              </div>
            </>
          )}

          {selectedFormat === 'mp4' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Resolution
                </label>
                <select
                  value={options.mp4Resolution}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      mp4Resolution: e.target.value as '720p' | '1080p' | '4k',
                    })
                  }
                  disabled={isExporting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="720p">720p (HD)</option>
                  <option value="1080p">1080p (Full HD)</option>
                  <option value="4k">4K (Ultra HD)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Frame Rate
                </label>
                <select
                  value={options.mp4Fps}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      mp4Fps: parseInt(e.target.value) as 30 | 60,
                    })
                  }
                  disabled={isExporting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value={30}>30 FPS</option>
                  <option value={60}>60 FPS</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="includeAudio"
                  checked={options.mp4IncludeAudio}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      mp4IncludeAudio: e.target.checked,
                    })
                  }
                  disabled={isExporting}
                  className="w-4 h-4 text-primary-500 border-gray-300 rounded focus:ring-primary-500"
                />
                <label htmlFor="includeAudio" className="text-sm text-gray-700">
                  Include background music (if available)
                </label>
              </div>
            </>
          )}

          {selectedFormat === 'png' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Resolution Scale
                </label>
                <select
                  value={options.pngScale}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      pngScale: parseFloat(e.target.value),
                    })
                  }
                  disabled={isExporting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value={1}>1x (Standard)</option>
                  <option value={2}>2x (High)</option>
                  <option value={3}>3x (Ultra)</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="exportAll"
                  checked={options.pngExportAll}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      pngExportAll: e.target.checked,
                    })
                  }
                  disabled={isExporting}
                  className="w-4 h-4 text-primary-500 border-gray-300 rounded focus:ring-primary-500"
                />
                <label htmlFor="exportAll" className="text-sm text-gray-700">
                  Export all pages as separate PNG files
                </label>
              </div>
              {!options.pngExportAll && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Page
                  </label>
                  <select
                    value={options.pngPageId}
                    onChange={(e) =>
                      setOptions({
                        ...options,
                        pngPageId: e.target.value,
                      })
                    }
                    disabled={isExporting}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    {project.pages.map((page, index) => (
                      <option key={page.id} value={page.id}>
                        Page {index + 1}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          {selectedFormat === 'zip' && (
            <div className="text-sm text-gray-600">
              <p>The ZIP archive will include:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Project JSON file with all page data</li>
                <li>All assets (images, stickers, videos)</li>
                <li>README with project information</li>
              </ul>
            </div>
          )}
        </div>

        {/* Progress */}
        {isExporting && (
          <div className="space-y-2">
            <ProgressBar
              progress={progress}
              label="Exporting..."
              showPercentage
              animated
              striped
            />
            {estimatedTime !== null && (
              <p className="text-sm text-gray-600 text-center">
                Estimated time remaining: {getEstimatedTime()}
              </p>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Success */}
        {downloadUrl && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-600">
              {downloadUrl === 'client-side-export'
                ? 'Export completed successfully! Files have been downloaded.'
                : 'Export completed successfully! Click the download button below.'}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Button
            variant="ghost"
            onClick={handleClose}
            disabled={isExporting}
          >
            Cancel
          </Button>
          {downloadUrl ? (
            <Button
              variant="primary"
              onClick={handleDownload}
              glow
              icon={
                downloadUrl === 'client-side-export' ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                )
              }
            >
              {downloadUrl === 'client-side-export' ? 'Done' : 'Download'}
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={handleExport}
              loading={isExporting}
              disabled={isExporting}
              glow
            >
              {isExporting ? 'Exporting...' : 'Export'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
