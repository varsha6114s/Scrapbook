import React, { forwardRef } from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      fullWidth = false,
      resize = 'vertical',
      className = '',
      ...props
    },
    ref
  ) => {
    const resizeClasses = {
      none: 'resize-none',
      vertical: 'resize-y',
      horizontal: 'resize-x',
      both: 'resize',
    };

    return (
      <div className={`${fullWidth ? 'w-full' : ''}`}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={`
            w-full
            px-4
            py-2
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
            ${resizeClasses[resize]}
            ${className}
          `}
          style={{
            backdropFilter: 'blur(16px) saturate(180%)',
            WebkitBackdropFilter: 'blur(16px) saturate(180%)',
          }}
          {...props}
        />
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

Textarea.displayName = 'Textarea';
