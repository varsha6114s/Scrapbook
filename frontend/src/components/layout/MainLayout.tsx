import React, { useState } from 'react';

interface MainLayoutProps {
  children: React.ReactNode;
  leftSidebar?: React.ReactNode;
  rightSidebar?: React.ReactNode;
  toolbar?: React.ReactNode;
  className?: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  leftSidebar,
  rightSidebar,
  toolbar,
  className = '',
}) => {
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);

  return (
    <div className={`h-screen flex flex-col overflow-hidden bg-gradient-to-br from-pastel-blue via-pastel-purple to-pastel-pink ${className}`}>
      {/* Mobile Menu Buttons */}
      <div className="lg:hidden fixed top-4 left-4 right-4 z-40 flex justify-between pointer-events-none">
        {leftSidebar && (
          <button
            onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
            className="
              pointer-events-auto
              p-3
              bg-white/30
              backdrop-blur-lg
              border
              border-white/40
              rounded-xl
              shadow-lg
              text-gray-700
              hover:bg-white/40
              transition-all
              duration-200
              active:scale-95
            "
            aria-label="Toggle left sidebar"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
        {rightSidebar && (
          <button
            onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
            className="
              pointer-events-auto
              p-3
              bg-white/30
              backdrop-blur-lg
              border
              border-white/40
              rounded-xl
              shadow-lg
              text-gray-700
              hover:bg-white/40
              transition-all
              duration-200
              active:scale-95
            "
            aria-label="Toggle right sidebar"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar - Desktop */}
        {leftSidebar && (
          <>
            <aside className="hidden lg:block w-64 xl:w-72 flex-shrink-0 overflow-y-auto">
              {leftSidebar}
            </aside>
            
            {/* Left Sidebar - Mobile Overlay */}
            {leftSidebarOpen && (
              <>
                <div
                  className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40 animate-fade-in"
                  onClick={() => setLeftSidebarOpen(false)}
                />
                <aside className="lg:hidden fixed left-0 top-0 bottom-0 w-80 max-w-[85vw] z-50 overflow-y-auto animate-slide-in-left">
                  {leftSidebar}
                </aside>
              </>
            )}
          </>
        )}

        {/* Center Canvas Area */}
        <main className="flex-1 overflow-hidden relative">
          {children}
        </main>

        {/* Right Sidebar - Desktop */}
        {rightSidebar && (
          <>
            <aside className="hidden lg:block w-80 xl:w-96 flex-shrink-0 overflow-y-auto">
              {rightSidebar}
            </aside>
            
            {/* Right Sidebar - Mobile Overlay */}
            {rightSidebarOpen && (
              <>
                <div
                  className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40 animate-fade-in"
                  onClick={() => setRightSidebarOpen(false)}
                />
                <aside className="lg:hidden fixed right-0 top-0 bottom-0 w-80 max-w-[85vw] z-50 overflow-y-auto animate-slide-in-right">
                  {rightSidebar}
                </aside>
              </>
            )}
          </>
        )}
      </div>

      {/* Bottom Toolbar */}
      {toolbar && (
        <footer className="flex-shrink-0 border-t border-white/20">
          {toolbar}
        </footer>
      )}
    </div>
  );
};
