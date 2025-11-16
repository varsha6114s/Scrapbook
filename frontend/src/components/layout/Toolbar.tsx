import React from 'react';
import { GlassPanel } from '../ui/GlassPanel';
import { Tooltip } from '../ui/Tooltip';

interface ToolbarProps {
  children?: React.ReactNode;
  className?: string;
}

interface ToolbarButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  badge?: string | number;
}

export const Toolbar: React.FC<ToolbarProps> = ({ children, className = '' }) => {
  return (
    <GlassPanel
      className={`px-2 sm:px-4 py-2 sm:py-3 ${className}`}
      variant="light"
      blur="lg"
      rounded="none"
      border={true}
    >
      <div className="flex items-center justify-between gap-2 sm:gap-4 overflow-x-auto">
        {children}
      </div>
    </GlassPanel>
  );
};

export const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  icon,
  label,
  onClick,
  active = false,
  disabled = false,
  badge,
}) => {
  return (
    <Tooltip content={label}>
      <button
        onClick={onClick}
        disabled={disabled}
        className={`
          relative
          p-2 sm:p-3
          rounded-lg
          transition-all
          duration-200
          touch-manipulation
          ${
            active
              ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
              : 'text-gray-700 hover:bg-white/40 active:bg-white/50'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95'}
        `}
        aria-label={label}
      >
        {icon}
        {badge !== undefined && (
          <span
            className="
              absolute
              -top-1
              -right-1
              px-1.5
              py-0.5
              text-xs
              font-bold
              text-white
              bg-red-500
              rounded-full
              min-w-[20px]
              text-center
            "
          >
            {badge}
          </span>
        )}
      </button>
    </Tooltip>
  );
};

export const ToolbarDivider: React.FC = () => {
  return <div className="h-8 w-px bg-white/30" />;
};

export const ToolbarGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <div className="flex items-center gap-2">{children}</div>;
};
