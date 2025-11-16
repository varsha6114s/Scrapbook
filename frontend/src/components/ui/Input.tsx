import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      icon,
      fullWidth = false,
      className = '',
      ...props
    },
    ref
  ) => {
    return (
      <div className={`${fullWidth ? 'w-full' : ''}`}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`
              w-full
              px-4
              py-2
              ${icon ? 'pl-10' : ''}
              bg-white/30
              backdrop-blur-lg
              border
              ${error ? 'border-red-400/60' : 'border-white/40'}
              rounded-lg
              text-gray-800
              placeholder-gray-500
              shadow-sm
              transition-all
              duration-200
              focus:outline-none
              focus:ring-2
              ${error ? 'focus:ring-red-400/50' : 'focus:ring-primary-400/50'}
              focus:border-transparent
              focus:bg-white/50
              focus:shadow-md
              hover:bg-white/40
              hover:border-white/50
              disabled:opacity-50
              disabled:cursor-not-allowed
              ${className}
            `}
            style={{
              backdropFilter: 'blur(16px) saturate(180%)',
              WebkitBackdropFilter: 'blur(16px) saturate(180%)',
            }}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1 text-sm text-red-600">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-sm text-gray-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
