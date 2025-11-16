import React, { useRef, useEffect } from 'react';
import { Group, Image as KonvaImage, Text as KonvaText, Line, Circle, Path, Rect } from 'react-konva';
import type Konva from 'konva';
import KonvaLib from 'konva';
import { useProjectStore } from '../../stores/projectStore';
import type { Element, ImageProperties, Animation } from '../../types';
import {
  isImageElement,
  isTextElement,
  isDrawingElement,
  isStickerElement,
  isVideoElement,
} from '../../types';
import useImage from 'use-image';

interface CanvasElementProps {
  element: Element;
  isSelected: boolean;
  onSelect: () => void;
  pageId?: string;
  snapToGrid?: boolean;
  gridSize?: number;
  isPreview?: boolean;
  onUpdate?: (updates: Partial<Element>) => void;
}

// Apply preset filter values
const getPresetFilterValues = (preset: string) => {
  switch (preset) {
    case 'vintage':
      return { brightness: 0.9, contrast: 1.1, saturation: 0.7 };
    case 'blackAndWhite':
      return { brightness: 1, contrast: 1.2, saturation: 0 };
    case 'sepia':
      return { brightness: 1.1, contrast: 0.9, saturation: 0.5 };
    case 'vibrant':
      return { brightness: 1.1, contrast: 1.2, saturation: 1.5 };
    default:
      return null;
  }
};

// Image Element Component
const ImageElement: React.FC<{ element: Element & { properties: ImageProperties } }> = ({ element }) => {
  const [image] = useImage(element.properties.url, 'anonymous');
  const imageRef = useRef<Konva.Image>(null);
  
  useEffect(() => {
    if (imageRef.current && image) {
      const filters = element.properties.filters;
      const konvaFilters = [];
      
      // Apply brightness, contrast, saturation
      if (filters.brightness !== 1 || filters.contrast !== 1 || filters.saturation !== 1) {
        konvaFilters.push(KonvaLib.Filters.Brighten);
        konvaFilters.push(KonvaLib.Filters.Contrast);
        konvaFilters.push(KonvaLib.Filters.HSL);
      }
      
      // Apply blur
      if (filters.blur > 0) {
        konvaFilters.push(KonvaLib.Filters.Blur);
      }
      
      imageRef.current.filters(konvaFilters);
      
      // Set filter values
      let brightness = filters.brightness;
      let contrast = filters.contrast;
      let saturation = filters.saturation;
      
      // Apply preset if set
      if (filters.preset && filters.preset !== 'none') {
        const presetValues = getPresetFilterValues(filters.preset);
        if (presetValues) {
          brightness = presetValues.brightness;
          contrast = presetValues.contrast;
          saturation = presetValues.saturation;
        }
      }
      
      // Brightness (Konva uses -1 to 1 range, we use 0 to 2)
      imageRef.current.brightness((brightness - 1) * 0.5);
      
      // Contrast (Konva uses -100 to 100, we use 0 to 2)
      imageRef.current.contrast((contrast - 1) * 100);
      
      // Saturation (Konva uses -2 to 10, we use 0 to 2)
      imageRef.current.saturation(saturation - 1);
      
      // Blur
      if (filters.blur > 0) {
        imageRef.current.blurRadius(filters.blur);
      }
      
      imageRef.current.cache();
      imageRef.current.getLayer()?.batchDraw();
    }
  }, [image, element.properties.filters]);
  
  // Apply shadow if present
  const shadowProps = element.properties.shadow
    ? {
        shadowColor: element.properties.shadow.color,
        shadowBlur: element.properties.shadow.blur,
        shadowOffsetX: element.properties.shadow.offsetX,
        shadowOffsetY: element.properties.shadow.offsetY,
        shadowEnabled: true,
      }
    : {};
  
  // Apply crop if present (non-destructive)
  const cropProps = element.properties.crop
    ? {
        crop: {
          x: element.properties.crop.x,
          y: element.properties.crop.y,
          width: element.properties.crop.width,
          height: element.properties.crop.height,
        },
      }
    : {};
  
  return (
    <KonvaImage
      ref={imageRef}
      image={image}
      x={0}
      y={0}
      width={element.width}
      height={element.height}
      opacity={element.opacity}
      {...shadowProps}
      {...cropProps}
    />
  );
};

// Text Element Component
const TextElement: React.FC<{ element: Element & { properties: any } }> = ({ element }) => {
  const props = element.properties;
  
  return (
    <KonvaText
      text={props.content}
      x={0}
      y={0}
      width={element.width}
      height={element.height}
      fontSize={props.fontSize}
      fontFamily={props.fontFamily}
      fontStyle={props.fontWeight === 'bold' ? 'bold' : 'normal'}
      fill={props.color}
      align={props.align}
      lineHeight={props.lineHeight}
      opacity={element.opacity}
    />
  );
};

// Sticker Element Component
const StickerElement: React.FC<{ element: Element & { properties: any } }> = ({ element }) => {
  const [image] = useImage(element.properties.url, 'anonymous');
  
  // Apply shadow if present (stickers can have shadows too)
  const shadowProps = element.properties.shadow
    ? {
        shadowColor: element.properties.shadow.color,
        shadowBlur: element.properties.shadow.blur,
        shadowOffsetX: element.properties.shadow.offsetX,
        shadowOffsetY: element.properties.shadow.offsetY,
        shadowEnabled: true,
      }
    : {};
  
  return (
    <KonvaImage
      image={image}
      x={0}
      y={0}
      width={element.width}
      height={element.height}
      opacity={element.opacity}
      {...shadowProps}
    />
  );
};

// Video Element Component (shows thumbnail)
const VideoElement: React.FC<{ element: Element & { properties: any } }> = ({ element }) => {
  const [thumbnail] = useImage(
    element.properties.thumbnailUrl || element.properties.url,
    'anonymous'
  );
  
  return (
    <>
      <KonvaImage
        image={thumbnail}
        x={0}
        y={0}
        width={element.width}
        height={element.height}
        opacity={element.opacity}
      />
      {/* Play button overlay - would render a play icon here */}
    </>
  );
};

// Drawing Element Component
const DrawingElement: React.FC<{ element: Element & { properties: any } }> = ({ element }) => {
  const props = element.properties;
  
  return (
    <>
      {props.paths?.map((path: any, index: number) => (
        <Line
          key={index}
          points={path.points}
          stroke={path.strokeColor}
          strokeWidth={path.strokeWidth}
          tension={0.5}
          lineCap="round"
          lineJoin="round"
          opacity={element.opacity}
        />
      ))}
    </>
  );
};

// Main Canvas Element Component
const CanvasElement: React.FC<CanvasElementProps> = ({
  element,
  onSelect,
  pageId,
  snapToGrid = false,
  gridSize = 20,
  isPreview = false,
  onUpdate,
}) => {
  const groupRef = useRef<Konva.Group>(null);
  const { updateElement } = useProjectStore();
  const animationRef = useRef<KonvaLib.Animation | null>(null);
  
  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    if (isPreview) return;
    
    let x = e.target.x();
    let y = e.target.y();
    
    // Apply snap to grid if enabled
    if (snapToGrid) {
      x = Math.round(x / gridSize) * gridSize;
      y = Math.round(y / gridSize) * gridSize;
      e.target.position({ x, y });
    }
    
    if (onUpdate) {
      onUpdate({ x, y });
    } else if (pageId) {
      updateElement(pageId, element.id, { x, y });
    }
  };
  
  // Play animation based on trigger
  const playAnimation = (animation: Animation) => {
    const group = groupRef.current;
    if (!group) return;
    
    // Stop any existing animation
    if (animationRef.current) {
      animationRef.current.stop();
    }
    
    const { type, duration, delay, easing } = animation;
    
    // Enforce duration limits (0.1 to 5 seconds)
    const validDuration = Math.max(0.1, Math.min(5, duration));
    const validDelay = Math.max(0, delay);
    
    // Convert easing string to Konva easing function
    const getEasingFunction = (easingStr: string) => {
      switch (easingStr) {
        case 'linear':
          return KonvaLib.Easings.Linear;
        case 'ease-in':
          return KonvaLib.Easings.EaseIn;
        case 'ease-out':
          return KonvaLib.Easings.EaseOut;
        case 'ease-in-out':
          return KonvaLib.Easings.EaseInOut;
        default:
          return KonvaLib.Easings.EaseOut;
      }
    };
    
    const easingFunc = getEasingFunction(easing);
    
    // Apply delay
    setTimeout(() => {
      switch (type) {
        case 'sparkle':
          // Sparkle: scale and opacity animation
          group.to({
            scaleX: 1.1,
            scaleY: 1.1,
            opacity: 0.8,
            duration: validDuration / 2,
            easing: easingFunc,
            onFinish: () => {
              group.to({
                scaleX: 1,
                scaleY: 1,
                opacity: element.opacity,
                duration: validDuration / 2,
                easing: easingFunc,
              });
            },
          });
          break;
          
        case 'bounce':
          // Bounce: vertical movement with easing
          const originalY = group.y();
          group.to({
            y: originalY - 30,
            duration: validDuration / 2,
            easing: KonvaLib.Easings.EaseOut,
            onFinish: () => {
              group.to({
                y: originalY,
                duration: validDuration / 2,
                easing: KonvaLib.Easings.BounceEaseOut,
              });
            },
          });
          break;
          
        case 'glow':
          // Glow: shadow animation using scale and opacity
          group.to({
            scaleX: 1.05,
            scaleY: 1.05,
            opacity: element.opacity * 1.2,
            duration: validDuration / 2,
            easing: easingFunc,
            onFinish: () => {
              group.to({
                scaleX: 1,
                scaleY: 1,
                opacity: element.opacity,
                duration: validDuration / 2,
                easing: easingFunc,
              });
            },
          });
          break;
          
        case 'fade':
          // Fade: opacity animation
          group.opacity(0);
          group.to({
            opacity: element.opacity,
            duration: validDuration,
            easing: easingFunc,
          });
          break;
          
        case 'slide':
          // Slide: horizontal movement
          const originalX = group.x();
          group.x(originalX - 50);
          group.opacity(0);
          group.to({
            x: originalX,
            opacity: element.opacity,
            duration: validDuration,
            easing: easingFunc,
          });
          break;
      }
    }, validDelay * 1000);
  };
  
  // Handle load trigger animations (skip in preview mode)
  useEffect(() => {
    if (!isPreview && element.animation && element.animation.trigger === 'load') {
      playAnimation(element.animation);
    }
  }, [element.animation, isPreview]);
  
  // Handle hover trigger
  const handleMouseEnter = () => {
    if (element.animation && element.animation.trigger === 'hover') {
      playAnimation(element.animation);
    }
  };
  
  const handleMouseLeave = () => {
    // Reset animation on mouse leave if needed
  };
  
  // Handle click trigger
  const handleClick = () => {
    onSelect();
    if (element.animation && element.animation.trigger === 'click') {
      playAnimation(element.animation);
    }
  };
  
  const renderElement = () => {
    if (isImageElement(element)) {
      return <ImageElement element={element} />;
    } else if (isTextElement(element)) {
      return <TextElement element={element} />;
    } else if (isStickerElement(element)) {
      return <StickerElement element={element} />;
    } else if (isVideoElement(element)) {
      return <VideoElement element={element} />;
    } else if (isDrawingElement(element)) {
      return <DrawingElement element={element} />;
    }
    return null;
  };
  
  return (
    <Group
      ref={groupRef}
      id={`element-${element.id}`}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      rotation={element.rotation}
      draggable={!element.locked && !isPreview}
      onClick={handleClick}
      onTap={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onDragEnd={handleDragEnd}
    >
      {/* Background */}
      {element.background?.color && (
        <Rect
          x={0}
          y={0}
          width={element.width}
          height={element.height}
          fill={element.background.color}
        />
      )}
      
      {renderElement()}
      
      {/* Border */}
      {element.border && element.border.width > 0 && element.border.style !== 'none' && (
        <Rect
          x={0}
          y={0}
          width={element.width}
          height={element.height}
          stroke={element.border.color}
          strokeWidth={element.border.width}
          dash={
            element.border.style === 'dashed'
              ? [10, 5]
              : element.border.style === 'dotted'
              ? [2, 4]
              : undefined
          }
          fill="transparent"
        />
      )}
      
      {/* Lock indicator (hide in preview) */}
      {!isPreview && element.locked && (
        <Group x={element.width - 20} y={5}>
          <Circle
            radius={10}
            fill="#ef4444"
            stroke="#ffffff"
            strokeWidth={2}
          />
          <Path
            data="M8,6 L8,4 C8,2.9 7.1,2 6,2 C4.9,2 4,2.9 4,4 L4,6 M3,6 L9,6 L9,10 L3,10 Z"
            fill="#ffffff"
            scale={{ x: 0.8, y: 0.8 }}
            offsetX={6}
            offsetY={6}
          />
        </Group>
      )}
    </Group>
  );
};

export { CanvasElement };
export default CanvasElement;
