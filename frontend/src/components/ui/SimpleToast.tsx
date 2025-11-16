import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

export type SimpleToastType = 'success' | 'error' | 'warning' | 'info';

interface SimpleToastProps {
  message: string;
  type: SimpleToastType;
  onClose: () => void;
  duration?: number;
}

const toastConfig = {
  success: {
    color: 'bg-green-500',
    icon: (
      <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
        <path d="M5 13l4 4L19 7" />
      </svg>
    ),
  },
  error: {
    color: 'bg-red-500',
    icon: (
      <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
        <path d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  },
  warning: {
    color: 'bg-yellow-500',
    icon: (
      <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
        <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
  info: {
    color: 'bg-blue-500',
    icon: (
      <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
        <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
};

export const SimpleToast: React.FC<SimpleToastProps> = ({
  message,
  type,
  onClose,
  duration = 3000,
}) => {
  const config = toastConfig[type];

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const content = (
    <div className="fixed top-4 right-4 z-50">
      <div
        className={`
          ${config.color}
          text-white
          px-4
          py-3
          rounded-lg
          shadow-lg
          backdrop-blur-md
          flex
          items-center
          gap-3
          min-w-[300px]
          max-w-md
          animate-in
          slide-in-from-right
          duration-300
        `}
      >
        {config.icon}
        <p className="flex-1 text-sm font-medium">{message}</p>
        <button
          onClick={onClose}
          className="
            p-1
            rounded
            hover:bg-white/20
            transition-colors
            duration-200
          "
          aria-label="Close notification"
        >
          <svg className="w-4 h-4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );

  return createPortal(content, document.body);
};
