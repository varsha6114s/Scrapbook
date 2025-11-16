import React from 'react';
import type { Project } from '../../types';

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
  onAction?: (action: 'open' | 'duplicate' | 'rename' | 'delete' | 'share') => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onClick,
  onAction,
}) => {
  const [showMenu, setShowMenu] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenu]);

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(!showMenu);
  };

  const handleActionClick = (
    e: React.MouseEvent,
    action: 'open' | 'duplicate' | 'rename' | 'delete' | 'share'
  ) => {
    e.stopPropagation();
    setShowMenu(false);
    onAction?.(action);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div
      onClick={onClick}
      className="
        group
        relative
        bg-white/40
        backdrop-blur-md
        border
        border-white/30
        rounded-2xl
        overflow-hidden
        cursor-pointer
        transition-all
        duration-200
        ease-out
        hover:scale-[1.02]
        hover:shadow-2xl
        hover:shadow-primary-500/20
        hover:border-primary-400/50
        hover:-translate-y-1
        will-change-transform
      "
    >
      {/* Cover Image */}
      <div className="aspect-[3/4] sm:aspect-[4/5] overflow-hidden bg-gradient-to-br from-primary-100 to-primary-200">
        {project.coverImageUrl ? (
          <img
            src={project.coverImageUrl}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 will-change-transform"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg
              className="w-16 h-16 text-primary-400"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 sm:p-4">
        {/* Title */}
        <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2 truncate">
          {project.title}
        </h3>

        {/* Metadata */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600 mb-3">
          <span className="flex items-center gap-1">
            <svg
              className="w-4 h-4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {formatDate(project.updatedAt)}
          </span>
          <span className="flex items-center gap-1">
            <svg
              className="w-4 h-4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {project.pages.length} {project.pages.length === 1 ? 'page' : 'pages'}
          </span>
        </div>

        {/* Tags */}
        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="
                  px-2
                  py-1
                  text-xs
                  font-medium
                  bg-primary-100
                  text-primary-700
                  rounded-full
                "
              >
                {tag}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="px-2 py-1 text-xs font-medium text-gray-500">
                +{project.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Menu Button */}
      {onAction && (
        <div className="absolute top-3 right-3" ref={menuRef}>
          <button
            onClick={handleMenuClick}
            className="
              p-2
              bg-white/80
              backdrop-blur-md
              border
              border-white/30
              rounded-lg
              text-gray-700
              hover:bg-white
              hover:shadow-lg
              transition-all
              duration-200
              opacity-0
              group-hover:opacity-100
            "
            aria-label="Project actions"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>

          {/* Dropdown Menu */}
          {showMenu && (
            <div
              className="
                absolute
                top-full
                right-0
                mt-2
                w-48
                bg-white/95
                backdrop-blur-xl
                border
                border-white/30
                rounded-xl
                shadow-2xl
                overflow-hidden
                z-10
              "
            >
              <button
                onClick={(e) => handleActionClick(e, 'open')}
                className="
                  w-full
                  px-4
                  py-3
                  text-left
                  text-sm
                  text-gray-700
                  hover:bg-primary-50
                  transition-colors
                  flex
                  items-center
                  gap-2
                "
              >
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
                Open Project
              </button>
              <button
                onClick={(e) => handleActionClick(e, 'duplicate')}
                className="
                  w-full
                  px-4
                  py-3
                  text-left
                  text-sm
                  text-gray-700
                  hover:bg-primary-50
                  transition-colors
                  flex
                  items-center
                  gap-2
                "
              >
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
                Duplicate
              </button>
              <button
                onClick={(e) => handleActionClick(e, 'rename')}
                className="
                  w-full
                  px-4
                  py-3
                  text-left
                  text-sm
                  text-gray-700
                  hover:bg-primary-50
                  transition-colors
                  flex
                  items-center
                  gap-2
                "
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Rename
              </button>
              <button
                onClick={(e) => handleActionClick(e, 'share')}
                className="
                  w-full
                  px-4
                  py-3
                  text-left
                  text-sm
                  text-gray-700
                  hover:bg-primary-50
                  transition-colors
                  flex
                  items-center
                  gap-2
                "
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Share
              </button>
              <div className="border-t border-gray-200" />
              <button
                onClick={(e) => handleActionClick(e, 'delete')}
                className="
                  w-full
                  px-4
                  py-3
                  text-left
                  text-sm
                  text-red-600
                  hover:bg-red-50
                  transition-colors
                  flex
                  items-center
                  gap-2
                "
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>
      )}

      {/* Hover Glow Effect */}
      <div
        className="
          absolute
          inset-0
          rounded-2xl
          opacity-0
          group-hover:opacity-100
          transition-opacity
          duration-300
          pointer-events-none
          bg-gradient-to-t
          from-primary-500/10
          to-transparent
        "
      />
    </div>
  );
};
