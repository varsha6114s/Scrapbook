import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { SimpleToast } from '../ui/SimpleToast';

interface ShareProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectTitle: string;
  shareToken?: string;
  viewCount?: number;
  onCreateShare: () => Promise<void>;
  onRevokeShare: () => Promise<void>;
  loading?: boolean;
}

export const ShareProjectModal: React.FC<ShareProjectModalProps> = ({
  isOpen,
  onClose,
  projectTitle,
  shareToken,
  viewCount = 0,
  onCreateShare,
  onRevokeShare,
  loading = false,
}) => {
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);

  const shareUrl = shareToken
    ? `${window.location.origin}/shared/${shareToken}`
    : '';

  const handleCopyLink = async () => {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setToastMessage('Link copied to clipboard!');
      setShowToast(true);
    } catch (error) {
      setToastMessage('Failed to copy link');
      setShowToast(true);
    }
  };

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Share Project" size="md">
        <div className="space-y-4">
          {shareToken ? (
            <>
              {/* Active Share */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-green-600"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      Link is active
                    </h3>
                    <p className="text-sm text-gray-600">
                      Anyone with this link can view "{projectTitle}"
                    </p>
                  </div>
                </div>

                {/* Share Link */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Shareable Link
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={shareUrl}
                      readOnly
                      className="
                        flex-1
                        px-4
                        py-2
                        bg-white/40
                        backdrop-blur-md
                        border
                        border-white/30
                        rounded-lg
                        text-gray-800
                        text-sm
                      "
                    />
                    <Button
                      variant="secondary"
                      onClick={handleCopyLink}
                      icon={
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      }
                    >
                      Copy
                    </Button>
                  </div>
                </div>

                {/* View Count */}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>{viewCount} {viewCount === 1 ? 'view' : 'views'}</span>
                </div>

                {/* Revoke Button */}
                <div className="pt-4 border-t border-white/20">
                  {!showRevokeConfirm ? (
                    <>
                      <Button
                        variant="danger"
                        onClick={() => setShowRevokeConfirm(true)}
                        icon={
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                          </svg>
                        }
                      >
                        Revoke Link
                      </Button>
                      <p className="text-xs text-gray-500 mt-2">
                        This will disable the current link. You can create a new one later.
                      </p>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <p className="text-sm text-red-800 font-medium">
                          Are you sure you want to revoke this link?
                        </p>
                        <p className="text-xs text-red-600 mt-1">
                          Anyone with the current link will no longer be able to view your project.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="danger"
                          onClick={async () => {
                            await onRevokeShare();
                            setShowRevokeConfirm(false);
                          }}
                          loading={loading}
                          className="flex-1"
                        >
                          Yes, Revoke
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => setShowRevokeConfirm(false)}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* No Active Share */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-primary-600"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Share "{projectTitle}"
                    </h3>
                    <p className="text-gray-600">
                      Create a shareable link that allows anyone to view your scrapbook.
                      They won't be able to edit it, only view the pages and animations.
                    </p>
                  </div>
                </div>

                <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-primary-900 mb-2">
                    What viewers can do:
                  </h4>
                  <ul className="text-sm text-primary-800 space-y-1">
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      View all pages
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      See animations
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Navigate between pages
                    </li>
                  </ul>
                </div>

                <Button
                  variant="primary"
                  onClick={onCreateShare}
                  loading={loading}
                  glow
                  className="w-full"
                >
                  Generate Shareable Link
                </Button>
              </div>
            </>
          )}

          <div className="flex justify-end pt-4 border-t border-white/20">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {showToast && (
        <SimpleToast
          message={toastMessage}
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </>
  );
};
