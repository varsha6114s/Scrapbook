import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProjectStore } from '../../stores/projectStore';
import type { Animation, AnimationType, AnimationTrigger } from '../../types';
import { GlassPanel } from '../ui/GlassPanel';
import { Button } from '../ui/Button';

interface AnimationControlsProps {
  elementId: string;
  pageId: string;
  currentAnimation?: Animation;
}

const ANIMATION_TYPES: { value: AnimationType; label: string; description: string }[] = [
  { value: 'sparkle', label: 'Sparkle', description: 'Particle effects with twinkling stars' },
  { value: 'bounce', label: 'Bounce', description: 'Spring physics bouncing motion' },
  { value: 'glow', label: 'Glow', description: 'Pulsing glow effect' },
  { value: 'fade', label: 'Fade', description: 'Smooth opacity transition' },
  { value: 'slide', label: 'Slide', description: 'Directional sliding movement' },
];

const ANIMATION_TRIGGERS: { value: AnimationTrigger; label: string; icon: string }[] = [
  { value: 'load', label: 'On Page Load', icon: '⚡' },
  { value: 'hover', label: 'On Hover', icon: '👆' },
  { value: 'click', label: 'On Click', icon: '🖱️' },
];

const EASING_OPTIONS = [
  { value: 'linear', label: 'Linear' },
  { value: 'ease', label: 'Ease' },
  { value: 'ease-in', label: 'Ease In' },
  { value: 'ease-out', label: 'Ease Out' },
  { value: 'ease-in-out', label: 'Ease In Out' },
];

const AnimationControls: React.FC<AnimationControlsProps> = ({
  elementId,
  pageId,
  currentAnimation,
}) => {
  const { updateElement } = useProjectStore();
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  
  // Local state for animation settings
  const [animationType, setAnimationType] = useState<AnimationType>(
    currentAnimation?.type || 'fade'
  );
  const [duration, setDuration] = useState(currentAnimation?.duration || 1);
  const [delay, setDelay] = useState(currentAnimation?.delay || 0);
  const [easing, setEasing] = useState(currentAnimation?.easing || 'ease-out');
  const [trigger, setTrigger] = useState<AnimationTrigger>(
    currentAnimation?.trigger || 'load'
  );
  
  // Update local state when currentAnimation changes
  useEffect(() => {
    if (currentAnimation) {
      setAnimationType(currentAnimation.type);
      setDuration(currentAnimation.duration);
      setDelay(currentAnimation.delay);
      setEasing(currentAnimation.easing);
      setTrigger(currentAnimation.trigger);
    }
  }, [currentAnimation]);
  
  const handleApplyAnimation = () => {
    const animation: Animation = {
      type: animationType,
      duration: Math.max(0.1, Math.min(5, duration)), // Enforce 0.1-5s limit
      delay: Math.max(0, delay),
      easing,
      trigger,
    };
    
    updateElement(pageId, elementId, { animation });
  };
  
  const handleRemoveAnimation = () => {
    updateElement(pageId, elementId, { animation: undefined });
  };
  
  const handlePreview = () => {
    setIsPreviewPlaying(true);
    setTimeout(() => {
      setIsPreviewPlaying(false);
    }, (duration + delay) * 1000);
  };
  
  const getAnimationPreviewVariants = () => {
    const baseVariants = {
      initial: {},
      animate: {},
    };
    
    switch (animationType) {
      case 'sparkle':
        return {
          initial: { scale: 1, opacity: 1 },
          animate: {
            scale: [1, 1.1, 1],
            opacity: [1, 0.8, 1],
            transition: {
              duration,
              delay,
              ease: easing,
            },
          },
        };
      case 'bounce':
        return {
          initial: { y: 0 },
          animate: {
            y: [0, -20, 0],
            transition: {
              duration,
              delay,
              ease: 'easeOut',
              times: [0, 0.5, 1],
            },
          },
        };
      case 'glow':
        return {
          initial: { filter: 'drop-shadow(0 0 0px rgba(255,255,255,0))' },
          animate: {
            filter: [
              'drop-shadow(0 0 0px rgba(255,255,255,0))',
              'drop-shadow(0 0 20px rgba(255,255,255,0.8))',
              'drop-shadow(0 0 0px rgba(255,255,255,0))',
            ],
            transition: {
              duration,
              delay,
              ease: easing,
            },
          },
        };
      case 'fade':
        return {
          initial: { opacity: 0 },
          animate: {
            opacity: 1,
            transition: {
              duration,
              delay,
              ease: easing,
            },
          },
        };
      case 'slide':
        return {
          initial: { x: -50, opacity: 0 },
          animate: {
            x: 0,
            opacity: 1,
            transition: {
              duration,
              delay,
              ease: easing,
            },
          },
        };
      default:
        return baseVariants;
    }
  };
  
  return (
    <GlassPanel className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800">Animation</h3>
        {currentAnimation && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRemoveAnimation}
            className="text-red-500 hover:text-red-600"
          >
            Remove
          </Button>
        )}
      </div>
      
      {/* Animation Type Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Animation Type
        </label>
        <div className="grid grid-cols-2 gap-2">
          {ANIMATION_TYPES.map((type) => (
            <button
              key={type.value}
              onClick={() => setAnimationType(type.value)}
              className={`p-3 rounded-lg border-2 transition-all text-left ${
                animationType === type.value
                  ? 'border-blue-400 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium text-sm">{type.label}</div>
              <div className="text-xs text-gray-500 mt-1">{type.description}</div>
            </button>
          ))}
        </div>
      </div>
      
      {/* Duration Control */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Duration: {duration.toFixed(1)}s
        </label>
        <input
          type="range"
          min="0.1"
          max="5"
          step="0.1"
          value={duration}
          onChange={(e) => setDuration(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>0.1s</span>
          <span>5s</span>
        </div>
      </div>
      
      {/* Delay Control */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Delay: {delay.toFixed(1)}s
        </label>
        <input
          type="range"
          min="0"
          max="3"
          step="0.1"
          value={delay}
          onChange={(e) => setDelay(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>0s</span>
          <span>3s</span>
        </div>
      </div>
      
      {/* Easing Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Easing
        </label>
        <select
          value={easing}
          onChange={(e) => setEasing(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {EASING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      
      {/* Trigger Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Trigger
        </label>
        <div className="grid grid-cols-3 gap-2">
          {ANIMATION_TRIGGERS.map((triggerOption) => (
            <button
              key={triggerOption.value}
              onClick={() => setTrigger(triggerOption.value)}
              className={`p-2 rounded-lg border-2 transition-all text-center ${
                trigger === triggerOption.value
                  ? 'border-blue-400 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-xl mb-1">{triggerOption.icon}</div>
              <div className="text-xs font-medium">{triggerOption.label}</div>
            </button>
          ))}
        </div>
      </div>
      
      {/* Preview */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Preview
        </label>
        <div className="h-24 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            {isPreviewPlaying && (
              <motion.div
                key={`preview-${Date.now()}`}
                style={{
                  width: '4rem',
                  height: '4rem',
                  background: 'linear-gradient(to bottom right, #60a5fa, #a855f7)',
                  borderRadius: '0.5rem',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                }}
                variants={getAnimationPreviewVariants()}
                initial="initial"
                animate="animate"
              />
            )}
            {!isPreviewPlaying && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{
                  color: '#9ca3af',
                  fontSize: '0.875rem',
                }}
              >
                Click preview to see animation
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <Button
          variant="secondary"
          onClick={handlePreview}
          disabled={isPreviewPlaying}
          className="w-full"
        >
          {isPreviewPlaying ? 'Playing...' : 'Preview Animation'}
        </Button>
      </div>
      
      {/* Apply Button */}
      <Button
        variant="primary"
        onClick={handleApplyAnimation}
        className="w-full"
      >
        Apply Animation
      </Button>
    </GlassPanel>
  );
};

export default AnimationControls;
