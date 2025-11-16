import type { Animation } from '../types';

/**
 * Animation Engine
 * Provides animation variants and utilities for Framer Motion
 */

export interface AnimationVariants {
  initial: any;
  animate: any;
  exit?: any;
}

/**
 * Sparkle animation with particle effects
 * Creates a twinkling effect with scale and opacity changes
 */
export const getSparkleAnimation = (animation: Animation): AnimationVariants => {
  const { duration, delay, easing } = animation;
  
  return {
    initial: {
      scale: 1,
      opacity: 1,
      filter: 'brightness(1)',
    },
    animate: {
      scale: [1, 1.05, 1.1, 1.05, 1],
      opacity: [1, 0.9, 1, 0.9, 1],
      filter: [
        'brightness(1)',
        'brightness(1.3)',
        'brightness(1.5)',
        'brightness(1.3)',
        'brightness(1)',
      ],
      transition: {
        duration: Math.max(0.1, Math.min(5, duration)),
        delay: Math.max(0, delay),
        ease: easing,
        times: [0, 0.25, 0.5, 0.75, 1],
      },
    },
  };
};

/**
 * Bounce animation with spring physics
 * Creates a bouncing motion with realistic spring physics
 */
export const getBounceAnimation = (animation: Animation): AnimationVariants => {
  const { duration, delay } = animation;
  
  return {
    initial: {
      y: 0,
      scale: 1,
    },
    animate: {
      y: [0, -30, 0, -15, 0, -5, 0],
      scale: [1, 1.02, 0.98, 1.01, 0.99, 1],
      transition: {
        duration: Math.max(0.1, Math.min(5, duration)),
        delay: Math.max(0, delay),
        ease: 'easeOut',
        times: [0, 0.2, 0.4, 0.6, 0.75, 0.9, 1],
      },
    },
  };
};

/**
 * Glow animation with pulsing effect
 * Creates a pulsing glow effect using drop-shadow
 */
export const getGlowAnimation = (animation: Animation): AnimationVariants => {
  const { duration, delay, easing } = animation;
  
  return {
    initial: {
      filter: 'drop-shadow(0 0 0px rgba(255, 255, 255, 0))',
    },
    animate: {
      filter: [
        'drop-shadow(0 0 0px rgba(255, 255, 255, 0))',
        'drop-shadow(0 0 10px rgba(147, 197, 253, 0.5))',
        'drop-shadow(0 0 20px rgba(147, 197, 253, 0.8))',
        'drop-shadow(0 0 30px rgba(147, 197, 253, 1))',
        'drop-shadow(0 0 20px rgba(147, 197, 253, 0.8))',
        'drop-shadow(0 0 10px rgba(147, 197, 253, 0.5))',
        'drop-shadow(0 0 0px rgba(255, 255, 255, 0))',
      ],
      transition: {
        duration: Math.max(0.1, Math.min(5, duration)),
        delay: Math.max(0, delay),
        ease: easing,
        times: [0, 0.2, 0.4, 0.5, 0.6, 0.8, 1],
      },
    },
  };
};

/**
 * Fade animation with opacity transition
 * Creates a smooth fade-in effect
 */
export const getFadeAnimation = (animation: Animation): AnimationVariants => {
  const { duration, delay, easing } = animation;
  
  return {
    initial: {
      opacity: 0,
    },
    animate: {
      opacity: 1,
      transition: {
        duration: Math.max(0.1, Math.min(5, duration)),
        delay: Math.max(0, delay),
        ease: easing,
      },
    },
  };
};

/**
 * Slide animation with directional movement
 * Creates a sliding motion from left to right with fade
 */
export const getSlideAnimation = (animation: Animation, direction: 'left' | 'right' | 'up' | 'down' = 'left'): AnimationVariants => {
  const { duration, delay, easing } = animation;
  
  const getInitialPosition = () => {
    switch (direction) {
      case 'left':
        return { x: -50, y: 0 };
      case 'right':
        return { x: 50, y: 0 };
      case 'up':
        return { x: 0, y: -50 };
      case 'down':
        return { x: 0, y: 50 };
      default:
        return { x: -50, y: 0 };
    }
  };
  
  return {
    initial: {
      ...getInitialPosition(),
      opacity: 0,
    },
    animate: {
      x: 0,
      y: 0,
      opacity: 1,
      transition: {
        duration: Math.max(0.1, Math.min(5, duration)),
        delay: Math.max(0, delay),
        ease: easing,
      },
    },
  };
};

/**
 * Get animation variants based on animation type
 */
export const getAnimationVariants = (animation: Animation): AnimationVariants => {
  // Enforce duration limits (0.1 to 5 seconds)
  const validatedAnimation: Animation = {
    ...animation,
    duration: Math.max(0.1, Math.min(5, animation.duration)),
    delay: Math.max(0, animation.delay),
  };
  
  switch (validatedAnimation.type) {
    case 'sparkle':
      return getSparkleAnimation(validatedAnimation);
    case 'bounce':
      return getBounceAnimation(validatedAnimation);
    case 'glow':
      return getGlowAnimation(validatedAnimation);
    case 'fade':
      return getFadeAnimation(validatedAnimation);
    case 'slide':
      return getSlideAnimation(validatedAnimation);
    default:
      return {
        initial: {},
        animate: {},
      };
  }
};

/**
 * Check if animation should play based on trigger
 */
export const shouldPlayAnimation = (
  trigger: 'load' | 'hover' | 'click',
  currentTrigger: 'load' | 'hover' | 'click'
): boolean => {
  return trigger === currentTrigger;
};

/**
 * Get CSS for hover animations (for non-Framer Motion contexts)
 */
export const getHoverAnimationCSS = (animation: Animation): string => {
  const { duration, easing } = animation;
  
  switch (animation.type) {
    case 'sparkle':
      return `
        transition: all ${duration}s ${easing};
        &:hover {
          transform: scale(1.1);
          filter: brightness(1.5);
        }
      `;
    case 'bounce':
      return `
        transition: transform ${duration}s ease-out;
        &:hover {
          animation: bounce ${duration}s ease-out;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-30px); }
        }
      `;
    case 'glow':
      return `
        transition: filter ${duration}s ${easing};
        &:hover {
          filter: drop-shadow(0 0 30px rgba(147, 197, 253, 1));
        }
      `;
    case 'fade':
      return `
        transition: opacity ${duration}s ${easing};
        &:hover {
          opacity: 0.7;
        }
      `;
    case 'slide':
      return `
        transition: transform ${duration}s ${easing};
        &:hover {
          transform: translateX(10px);
        }
      `;
    default:
      return '';
  }
};

/**
 * Particle system for sparkle effect
 * Generates particle positions for sparkle animation
 */
export interface Particle {
  id: string;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

export const generateSparkleParticles = (count: number = 8): Particle[] => {
  const particles: Particle[] = [];
  
  for (let i = 0; i < count; i++) {
    particles.push({
      id: `particle-${i}`,
      x: Math.random() * 100 - 50, // -50 to 50
      y: Math.random() * 100 - 50, // -50 to 50
      size: Math.random() * 4 + 2, // 2 to 6
      delay: Math.random() * 0.5, // 0 to 0.5s
      duration: Math.random() * 0.5 + 0.5, // 0.5 to 1s
    });
  }
  
  return particles;
};

/**
 * Calculate animation timing for 60fps playback
 */
export const calculateFrameTiming = (duration: number): number => {
  const fps = 60;
  const frameTime = 1000 / fps; // ~16.67ms
  const totalFrames = Math.ceil((duration * 1000) / frameTime);
  
  return totalFrames;
};

/**
 * Validate animation parameters
 */
export const validateAnimation = (animation: Animation): Animation => {
  return {
    ...animation,
    duration: Math.max(0.1, Math.min(5, animation.duration)),
    delay: Math.max(0, animation.delay),
  };
};
