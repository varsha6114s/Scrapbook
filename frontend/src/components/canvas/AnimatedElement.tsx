import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Element } from '../../types';
import { getAnimationVariants, generateSparkleParticles } from '../../utils/animationEngine';

interface AnimatedElementProps {
  element: Element;
  children: React.ReactNode;
  onAnimationComplete?: () => void;
}

/**
 * AnimatedElement wraps canvas elements with Framer Motion animations
 * This component creates an HTML overlay that syncs with the Konva element
 */
const AnimatedElement: React.FC<AnimatedElementProps> = ({
  element,
  children,
  onAnimationComplete,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [sparkleParticles, setSparkleParticles] = useState(generateSparkleParticles(8));
  const animationTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  
  const animation = element.animation;
  
  // Handle load trigger
  useEffect(() => {
    if (animation && animation.trigger === 'load') {
      setShouldAnimate(true);
      
      // Reset animation after it completes
      const timeout = setTimeout(() => {
        setShouldAnimate(false);
        onAnimationComplete?.();
      }, (animation.duration + animation.delay) * 1000);
      
      return () => clearTimeout(timeout);
    }
  }, [animation, onAnimationComplete]);
  
  // Handle hover trigger
  useEffect(() => {
    if (animation && animation.trigger === 'hover' && isHovered) {
      setShouldAnimate(true);
      
      // Clear any existing timeout
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
      
      // Reset animation after it completes
      animationTimeoutRef.current = setTimeout(() => {
        setShouldAnimate(false);
        onAnimationComplete?.();
      }, (animation.duration + animation.delay) * 1000);
    } else if (!isHovered) {
      setShouldAnimate(false);
    }
    
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, [animation, isHovered, onAnimationComplete]);
  
  // Handle click trigger
  useEffect(() => {
    if (animation && animation.trigger === 'click' && isClicked) {
      setShouldAnimate(true);
      
      // Reset animation after it completes
      const timeout = setTimeout(() => {
        setShouldAnimate(false);
        setIsClicked(false);
        onAnimationComplete?.();
      }, (animation.duration + animation.delay) * 1000);
      
      return () => clearTimeout(timeout);
    }
  }, [animation, isClicked, onAnimationComplete]);
  
  // Regenerate sparkle particles when animation restarts
  useEffect(() => {
    if (shouldAnimate && animation?.type === 'sparkle') {
      setSparkleParticles(generateSparkleParticles(8));
    }
  }, [shouldAnimate, animation?.type]);
  
  if (!animation) {
    return <>{children}</>;
  }
  
  const variants = getAnimationVariants(animation);
  
  const handleMouseEnter = () => {
    if (animation.trigger === 'hover') {
      setIsHovered(true);
    }
  };
  
  const handleMouseLeave = () => {
    if (animation.trigger === 'hover') {
      setIsHovered(false);
    }
  };
  
  const handleClick = () => {
    if (animation.trigger === 'click') {
      setIsClicked(true);
    }
  };
  
  // Render sparkle particles for sparkle animation
  const renderSparkleParticles = () => {
    if (animation.type !== 'sparkle' || !shouldAnimate) {
      return null;
    }
    
    return (
      <div className="absolute inset-0 pointer-events-none overflow-visible">
        {sparkleParticles.map((particle) => (
          <motion.div
            key={particle.id}
            style={{
              position: 'absolute',
              width: '4px',
              height: '4px',
              backgroundColor: '#fde047',
              borderRadius: '50%',
              left: '50%',
              top: '50%',
            }}
            initial={{
              x: 0,
              y: 0,
              scale: 0,
              opacity: 0,
            }}
            animate={{
              x: particle.x,
              y: particle.y,
              scale: [0, particle.size, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: particle.duration,
              delay: animation.delay + particle.delay,
              ease: 'easeOut',
            }}
          />
        ))}
      </div>
    );
  };
  
  return (
    <div
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={{
        cursor: animation.trigger === 'click' ? 'pointer' : 'default',
      }}
    >
      <AnimatePresence mode="wait">
        {shouldAnimate ? (
          <motion.div
            key={`animated-${element.id}`}
            initial={variants.initial}
            animate={variants.animate}
            exit={variants.exit}
            style={{ position: 'relative' }}
          >
            {children}
            {renderSparkleParticles()}
          </motion.div>
        ) : (
          <motion.div
            key={`static-${element.id}`}
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            style={{ position: 'relative' }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AnimatedElement;
