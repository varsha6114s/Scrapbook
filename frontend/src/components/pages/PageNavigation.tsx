import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProjectStore } from '../../stores/projectStore';

export const PageNavigation: React.FC = () => {
  const { currentProject, currentPageId, setCurrentPage } = useProjectStore();
  const [isAnimating, setIsAnimating] = useState(false);

  if (!currentProject) {
    return null;
  }

  const currentPageIndex = currentProject.pages.findIndex(p => p.id === currentPageId);
  const hasPrevious = currentPageIndex > 0;
  const hasNext = currentPageIndex < currentProject.pages.length - 1;

  const navigateToPage = (direction: 'prev' | 'next') => {
    if (isAnimating) return;

    let newIndex = currentPageIndex;
    if (direction === 'prev' && hasPrevious) {
      newIndex = currentPageIndex - 1;
    } else if (direction === 'next' && hasNext) {
      newIndex = currentPageIndex + 1;
    } else {
      return;
    }

    setIsAnimating(true);
    const newPageId = currentProject.pages[newIndex].id;
    
    // Delay page change to allow animation to start
    setTimeout(() => {
      setCurrentPage(newPageId);
      setTimeout(() => {
        setIsAnimating(false);
      }, 600); // Match animation duration
    }, 50);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        navigateToPage('prev');
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        navigateToPage('next');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPageIndex, isAnimating]);

  // Touch/swipe gestures
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      handleSwipe();
    };

    const handleSwipe = () => {
      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;
      const minSwipeDistance = 50;

      // Horizontal swipe is more significant than vertical
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0) {
          // Swipe right - go to previous page
          navigateToPage('prev');
        } else {
          // Swipe left - go to next page
          navigateToPage('next');
        }
      }
    };

    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [currentPageIndex, isAnimating]);

  return (
    <div className="absolute bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2 z-10 w-auto max-w-[90vw]">
      <div className="flex items-center gap-2 sm:gap-4 bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-3 sm:px-6 py-2 sm:py-3 shadow-lg">
        {/* Previous Button */}
        <button
          onClick={() => navigateToPage('prev')}
          disabled={!hasPrevious || isAnimating}
          className="
            p-2 sm:p-3
            rounded-full
            text-gray-700
            hover:bg-white/40
            active:bg-white/50
            disabled:opacity-50
            disabled:cursor-not-allowed
            transition-all
            duration-200
            touch-manipulation
          "
          aria-label="Previous page"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Page Indicator */}
        <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4">
          <span className="text-sm sm:text-base font-semibold text-gray-800">
            {currentPageIndex + 1}
          </span>
          <span className="text-sm sm:text-base text-gray-600">/</span>
          <span className="text-sm sm:text-base text-gray-600">
            {currentProject.pages.length}
          </span>
        </div>

        {/* Next Button */}
        <button
          onClick={() => navigateToPage('next')}
          disabled={!hasNext || isAnimating}
          className="
            p-2 sm:p-3
            rounded-full
            text-gray-700
            hover:bg-white/40
            active:bg-white/50
            disabled:opacity-50
            disabled:cursor-not-allowed
            transition-all
            duration-200
            touch-manipulation
          "
          aria-label="Next page"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Keyboard Shortcut Hint - Hidden on mobile */}
      <div className="hidden sm:block text-center mt-2">
        <p className="text-xs text-gray-600 bg-white/40 backdrop-blur-sm rounded-full px-3 py-1 inline-block">
          Use arrow keys or swipe to navigate
        </p>
      </div>
    </div>
  );
};

// Page Flip Animation Wrapper Component (for future use with canvas transitions)
type FlipDirection = 'forward' | 'backward' | null;

interface PageFlipWrapperProps {
  children: React.ReactNode;
  pageId: string;
}

export const PageFlipWrapper: React.FC<PageFlipWrapperProps> = ({ children, pageId }) => {
  const { currentPageId } = useProjectStore();
  const [direction, setDirection] = useState<FlipDirection>(null);
  const [prevPageId, setPrevPageId] = useState(pageId);

  useEffect(() => {
    if (prevPageId !== currentPageId) {
      // Determine direction based on page change
      setDirection('forward');
      setPrevPageId(currentPageId || '');
    }
  }, [currentPageId, prevPageId]);

  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.div
        key={pageId}
        custom={direction}
        variants={{
          enter: (dir: FlipDirection) => ({
            rotateY: dir === 'forward' ? 90 : -90,
            opacity: 0,
            scale: 0.95,
            z: -100,
          }),
          center: {
            rotateY: 0,
            opacity: 1,
            scale: 1,
            z: 0,
          },
          exit: (dir: FlipDirection) => ({
            rotateY: dir === 'forward' ? -90 : 90,
            opacity: 0,
            scale: 0.95,
            z: -100,
          }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{
          duration: 0.5,
          ease: [0.32, 0.72, 0, 1], // Custom easing for realistic page flip
          opacity: { duration: 0.3 },
        }}
        style={{
          transformStyle: 'preserve-3d',
          perspective: 1200,
          backfaceVisibility: 'hidden',
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};
