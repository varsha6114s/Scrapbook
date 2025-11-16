import React, { useState } from 'react';
import { GlassPanel } from '../ui/GlassPanel';

interface SidebarProps {
  children: React.ReactNode;
  title?: string;
  position?: 'left' | 'right';
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  children,
  title,
  position = 'left',
  collapsible = true,
  defaultCollapsed = false,
  className = '',
}) => {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div
      className={`
        h-full
        transition-all
        duration-300
        ease-in-out
        ${isCollapsed ? 'w-12' : 'w-full'}
        ${className}
      `}
    >
      <GlassPanel
        className="h-full flex flex-col"
        variant="light"
        blur="lg"
        rounded="none"
        border={true}
      >
        {/* Header */}
        {(title || collapsible) && (
          <div className="flex items-center justify-between p-4 border-b border-white/20">
            {!isCollapsed && title && (
              <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            )}
            {collapsible && (
              <button
                onClick={toggleCollapse}
                className="
                  p-2
                  rounded-lg
                  text-gray-600
                  hover:text-gray-800
                  hover:bg-white/30
                  transition-all
                  duration-200
                "
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                <svg
                  className={`w-5 h-5 transition-transform duration-300 ${
                    isCollapsed
                      ? position === 'left'
                        ? 'rotate-0'
                        : 'rotate-180'
                      : position === 'left'
                      ? 'rotate-180'
                      : 'rotate-0'
                  }`}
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
            )}
          </div>
        )}

        {/* Content */}
        <div
          className={`
            flex-1
            overflow-y-auto
            overflow-x-hidden
            ${isCollapsed ? 'hidden' : 'block'}
          `}
        >
          {children}
        </div>
      </GlassPanel>
    </div>
  );
};
