import React from 'react';

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  blur?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  opacity?: number;
  border?: boolean;
  shadow?: boolean;
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'light' | 'medium' | 'dark';
}

const blurClasses = {
  xs: 'backdrop-blur-[2px]',
  sm: 'backdrop-blur-sm',
  md: 'backdrop-blur-md',
  lg: 'backdrop-blur-lg',
  xl: 'backdrop-blur-xl',
  '2xl': 'backdrop-blur-2xl',
};

const roundedClasses = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
};

// Optimized glassmorphism variants for better readability
const variantStyles = {
  light: {
    bg: 'rgba(255, 255, 255, 0.25)',
    border: 'border-white/30',
    shadow: 'shadow-xl shadow-black/5',
  },
  medium: {
    bg: 'rgba(255, 255, 255, 0.15)',
    border: 'border-white/25',
    shadow: 'shadow-lg shadow-black/8',
  },
  dark: {
    bg: 'rgba(255, 255, 255, 0.08)',
    border: 'border-white/20',
    shadow: 'shadow-md shadow-black/10',
  },
};

export const GlassPanel: React.FC<GlassPanelProps> = ({
  children,
  className = '',
  blur = 'lg',
  opacity,
  border = true,
  shadow = true,
  rounded = 'lg',
  variant = 'light',
}) => {
  // Use variant styles unless custom opacity is provided
  const variantStyle = variantStyles[variant];
  const bgColor = opacity !== undefined 
    ? `rgba(255, 255, 255, ${Math.min(Math.max(opacity, 0), 100) / 100})`
    : variantStyle.bg;
  
  return (
    <div
      className={`
        ${blurClasses[blur]}
        ${roundedClasses[rounded]}
        ${border ? variantStyle.border : ''}
        ${shadow ? variantStyle.shadow : ''}
        border
        transition-all
        duration-300
        ${className}
      `}
      style={{
        backgroundColor: bgColor,
        backdropFilter: `blur(${blur === 'xs' ? '2px' : blur === 'sm' ? '4px' : blur === 'md' ? '12px' : blur === 'lg' ? '16px' : blur === 'xl' ? '24px' : '40px'}) saturate(180%)`,
        WebkitBackdropFilter: `blur(${blur === 'xs' ? '2px' : blur === 'sm' ? '4px' : blur === 'md' ? '12px' : blur === 'lg' ? '16px' : blur === 'xl' ? '24px' : '40px'}) saturate(180%)`,
      }}
    >
      {children}
    </div>
  );
};
