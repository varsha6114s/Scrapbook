import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Line } from 'react-konva';
import type Konva from 'konva';
import type { Path } from '../../types';

export type DrawingTool = 'brush' | 'eraser' | 'line' | 'rectangle' | 'circle' | 'triangle' | 'none';

interface DrawingToolsProps {
  isDrawing: boolean;
  currentTool: DrawingTool;
  brushSize: number;
  brushColor: string;
  brushOpacity: number;
  onPathComplete: (path: Path) => void;
  stageRef: React.RefObject<Konva.Stage | null>;
  pageWidth: number;
  pageHeight: number;
}

const DrawingTools: React.FC<DrawingToolsProps> = ({
  isDrawing,
  currentTool,
  brushSize,
  brushColor,
  brushOpacity,
  onPathComplete,
  stageRef,
  pageWidth,
  pageHeight,
}) => {
  const [currentPath, setCurrentPath] = useState<number[]>([]);
  const [isDrawingActive, setIsDrawingActive] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [shiftPressed, setShiftPressed] = useState(false);
  const isPressureSensitive = useRef(false);
  
  // Detect pressure sensitivity support
  useEffect(() => {
    const checkPressureSupport = (e: PointerEvent) => {
      if (e.pressure > 0 && e.pressure < 1) {
        isPressureSensitive.current = true;
      }
    };
    
    window.addEventListener('pointermove', checkPressureSupport, { once: true });
    return () => window.removeEventListener('pointermove', checkPressureSupport);
  }, []);
  
  // Track shift key for straight lines
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') setShiftPressed(true);
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') setShiftPressed(false);
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);
  
  const getPointerPosition = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return null;
    
    const pos = stage.getPointerPosition();
    if (!pos) return null;
    
    // Convert to canvas coordinates
    const scale = stage.scaleX();
    const stagePos = stage.position();
    
    return {
      x: (pos.x - stagePos.x) / scale,
      y: (pos.y - stagePos.y) / scale,
    };
  }, [stageRef]);
  
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent | TouchEvent | PointerEvent>) => {
    if (!isDrawing || currentTool === 'none') return;
    
    const pos = getPointerPosition();
    if (!pos) return;
    
    // Check if click is within page bounds
    if (pos.x < 0 || pos.x > pageWidth || pos.y < 0 || pos.y > pageHeight) return;
    
    setIsDrawingActive(true);
    setStartPoint(pos);
    
    // Get pressure if available
    const pressure = (e.evt as PointerEvent).pressure || 1;
    
    if (currentTool === 'brush' || currentTool === 'eraser') {
      setCurrentPath([pos.x, pos.y, pressure]);
    }
  }, [isDrawing, currentTool, getPointerPosition, pageWidth, pageHeight]);
  
  const handleMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent | TouchEvent | PointerEvent>) => {
    if (!isDrawingActive || !isDrawing || currentTool === 'none') return;
    
    const pos = getPointerPosition();
    if (!pos) return;
    
    // Clamp to page bounds
    const clampedPos = {
      x: Math.max(0, Math.min(pageWidth, pos.x)),
      y: Math.max(0, Math.min(pageHeight, pos.y)),
    };
    
    if (currentTool === 'brush' || currentTool === 'eraser') {
      const pressure = (e.evt as PointerEvent).pressure || 1;
      setCurrentPath(prev => [...prev, clampedPos.x, clampedPos.y, pressure]);
    } else if (currentTool === 'line' || currentTool === 'rectangle' || currentTool === 'circle' || currentTool === 'triangle') {
      // For shape tools, just update the end point
      if (startPoint) {
        let endX = clampedPos.x;
        let endY = clampedPos.y;
        
        // Snap to straight line if shift is pressed
        if (currentTool === 'line' && shiftPressed && startPoint) {
          const dx = Math.abs(endX - startPoint.x);
          const dy = Math.abs(endY - startPoint.y);
          
          if (dx > dy) {
            endY = startPoint.y; // Horizontal line
          } else {
            endX = startPoint.x; // Vertical line
          }
        }
        
        setCurrentPath([startPoint.x, startPoint.y, endX, endY]);
      }
    }
  }, [isDrawingActive, isDrawing, currentTool, getPointerPosition, startPoint, shiftPressed, pageWidth, pageHeight]);
  
  const handleMouseUp = useCallback(() => {
    if (!isDrawingActive || !isDrawing || currentTool === 'none') return;
    
    setIsDrawingActive(false);
    
    if (currentPath.length > 0) {
      // Convert path to Path object
      const path: Path = {
        points: currentPath,
        strokeColor: currentTool === 'eraser' ? '#ffffff' : brushColor,
        strokeWidth: brushSize,
      };
      
      onPathComplete(path);
    }
    
    setCurrentPath([]);
    setStartPoint(null);
  }, [isDrawingActive, isDrawing, currentTool, currentPath, brushColor, brushSize, onPathComplete]);
  
  // Attach event listeners to stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    
    stage.on('mousedown touchstart', handleMouseDown);
    stage.on('mousemove touchmove', handleMouseMove);
    stage.on('mouseup touchend', handleMouseUp);
    stage.on('mouseleave', handleMouseUp);
    
    return () => {
      stage.off('mousedown touchstart', handleMouseDown);
      stage.off('mousemove touchmove', handleMouseMove);
      stage.off('mouseup touchend', handleMouseUp);
      stage.off('mouseleave', handleMouseUp);
    };
  }, [stageRef, handleMouseDown, handleMouseMove, handleMouseUp]);
  
  // Render current path being drawn
  if (!isDrawingActive || currentPath.length === 0) return null;
  
  const renderPath = () => {
    if (currentTool === 'brush' || currentTool === 'eraser') {
      // Render smooth brush stroke
      // Extract points without pressure for rendering
      const points: number[] = [];
      for (let i = 0; i < currentPath.length; i += 3) {
        points.push(currentPath[i], currentPath[i + 1]);
      }
      
      return (
        <Line
          points={points}
          stroke={currentTool === 'eraser' ? '#ffffff' : brushColor}
          strokeWidth={brushSize}
          tension={0.5}
          lineCap="round"
          lineJoin="round"
          globalCompositeOperation={currentTool === 'eraser' ? 'destination-out' : 'source-over'}
          opacity={brushOpacity}
        />
      );
    } else if (currentTool === 'line') {
      return (
        <Line
          points={currentPath}
          stroke={brushColor}
          strokeWidth={brushSize}
          lineCap="round"
          opacity={brushOpacity}
        />
      );
    } else if (currentTool === 'rectangle' && currentPath.length === 4) {
      const [x1, y1, x2, y2] = currentPath;
      
      return (
        <Line
          points={[x1, y1, x2, y1, x2, y2, x1, y2, x1, y1]}
          stroke={brushColor}
          strokeWidth={brushSize}
          lineCap="round"
          lineJoin="round"
          opacity={brushOpacity}
        />
      );
    } else if (currentTool === 'circle' && currentPath.length === 4) {
      const [x1, y1, x2, y2] = currentPath;
      const radius = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
      const segments = 64;
      const points: number[] = [];
      
      for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        points.push(
          x1 + radius * Math.cos(angle),
          y1 + radius * Math.sin(angle)
        );
      }
      
      return (
        <Line
          points={points}
          stroke={brushColor}
          strokeWidth={brushSize}
          lineCap="round"
          lineJoin="round"
          opacity={brushOpacity}
        />
      );
    } else if (currentTool === 'triangle' && currentPath.length === 4) {
      const [x1, y1, x2, y2] = currentPath;
      const width = x2 - x1;
      
      return (
        <Line
          points={[
            x1 + width / 2, y1,           // Top point
            x2, y2,                        // Bottom right
            x1, y2,                        // Bottom left
            x1 + width / 2, y1             // Back to top
          ]}
          stroke={brushColor}
          strokeWidth={brushSize}
          lineCap="round"
          lineJoin="round"
          opacity={brushOpacity}
        />
      );
    }
    
    return null;
  };
  
  return <>{renderPath()}</>;
};

export default DrawingTools;
