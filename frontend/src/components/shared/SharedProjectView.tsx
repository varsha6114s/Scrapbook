import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { apiClient } from '../../services/api';
import type { Project } from '../../types';

export const SharedProjectView: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  
  const [project, setProject] = useState<Project | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [viewCount, setViewCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSharedProject = async () => {
      if (!token) {
        setError('Invalid share link');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await apiClient.getSharedProject(token);
        setProject(response.project);
        setViewCount(response.viewCount);
        setError(null);
      } catch (err) {
        console.error('Failed to load shared project:', err);
        const errorMessage = apiClient.handleError(err);
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadSharedProject();
  }, [token]);

  const handleNextPage = () => {
    if (project && currentPageIndex < project.pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  const handleCreateOwn = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading shared project...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white/60 backdrop-blur-md border border-white/30 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Unable to Load Project
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button variant="primary" onClick={handleCreateOwn} glow>
              Create Your Own Scrapbook
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return null;
  }

  const currentPage = project.pages[currentPageIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100">
      {/* Header */}
      <header className="bg-white/40 backdrop-blur-md border-b border-white/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-800">{project.title}</h1>
              {project.description && (
                <p className="text-gray-600 text-sm mt-1">{project.description}</p>
              )}
            </div>
            <div className="flex items-center gap-4">
              {/* View Count */}
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-white/60 px-3 py-2 rounded-lg">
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
              
              {/* Create Your Own Button */}
              <Button
                variant="primary"
                onClick={handleCreateOwn}
                glow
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
                    <path d="M12 4v16m8-8H4" />
                  </svg>
                }
              >
                Create Your Own
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col items-center gap-6">
          {/* Canvas Display - Read-only */}
          <div className="bg-white/60 backdrop-blur-md border border-white/30 rounded-2xl p-6 shadow-xl">
            <div className="relative" style={{ width: currentPage.width, height: currentPage.height }}>
              {/* Simple canvas preview - just show the page background and elements */}
              <div
                className="relative overflow-hidden rounded-lg shadow-inner"
                style={{
                  width: currentPage.width,
                  height: currentPage.height,
                  backgroundColor: currentPage.backgroundColor || '#ffffff',
                }}
              >
                {/* Render elements */}
                {currentPage.elements
                  .sort((a, b) => a.zIndex - b.zIndex)
                  .map((element) => {
                    const props = element.properties as any;
                    return (
                      <div
                        key={element.id}
                        className="absolute"
                        style={{
                          left: element.x,
                          top: element.y,
                          width: element.width,
                          height: element.height,
                          transform: `rotate(${element.rotation}deg)`,
                          opacity: element.opacity,
                          zIndex: element.zIndex,
                        }}
                      >
                        {element.type === 'image' && props.url && (
                          <img
                            src={props.url}
                            alt=""
                            className="w-full h-full object-cover"
                            style={{
                              filter: props.filters
                                ? `brightness(${props.filters.brightness || 100}%) 
                                   contrast(${props.filters.contrast || 100}%) 
                                   saturate(${props.filters.saturation || 100}%) 
                                   blur(${props.filters.blur || 0}px)`
                                : undefined,
                            }}
                          />
                        )}
                        {element.type === 'text' && (
                          <div
                            style={{
                              fontFamily: props.fontFamily || 'Arial',
                              fontSize: props.fontSize || 16,
                              fontWeight: props.fontWeight || 'normal',
                              color: props.color || '#000000',
                              textAlign: props.align || 'left',
                              lineHeight: props.lineHeight || 1.5,
                            }}
                          >
                            {props.content}
                          </div>
                        )}
                        {element.type === 'sticker' && props.url && (
                          <img
                            src={props.url}
                            alt=""
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Page Navigation */}
          <div className="flex items-center gap-4">
            <Button
              variant="secondary"
              onClick={handlePrevPage}
              disabled={currentPageIndex === 0}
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
                  <path d="M15 19l-7-7 7-7" />
                </svg>
              }
            >
              Previous
            </Button>
            
            <div className="px-4 py-2 bg-white/60 backdrop-blur-md border border-white/30 rounded-lg">
              <span className="text-gray-700 font-medium">
                Page {currentPageIndex + 1} of {project.pages.length}
              </span>
            </div>
            
            <Button
              variant="secondary"
              onClick={handleNextPage}
              disabled={currentPageIndex === project.pages.length - 1}
            >
              <span className="flex items-center gap-2">
                Next
                <svg
                  className="w-5 h-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </Button>
          </div>

          {/* Page Indicator */}
          <div className="flex gap-2">
            {project.pages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPageIndex(index)}
                className={`
                  w-2 h-2 rounded-full transition-all duration-200
                  ${
                    index === currentPageIndex
                      ? 'bg-primary-600 w-8'
                      : 'bg-gray-300 hover:bg-gray-400'
                  }
                `}
                aria-label={`Go to page ${index + 1}`}
              />
            ))}
          </div>

          {/* Tags */}
          {project.tags && project.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 justify-center">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Call to Action */}
          <div className="mt-8 text-center bg-gradient-to-r from-primary-100 to-primary-200 rounded-2xl p-8 max-w-2xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Love this scrapbook?
            </h3>
            <p className="text-gray-600 mb-6">
              Create your own beautiful digital scrapbooks with our AI-powered tools.
              Add photos, text, stickers, and animations to bring your memories to life!
            </p>
            <Button
              variant="primary"
              onClick={handleCreateOwn}
              glow
              size="lg"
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
                  <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            >
              Start Creating Now
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 py-8 border-t border-white/30">
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-600 text-sm">
          <p>Made with ❤️ using AI-Powered Scrapbook Builder</p>
        </div>
      </footer>
    </div>
  );
};
