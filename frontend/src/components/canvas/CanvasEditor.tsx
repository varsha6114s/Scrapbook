import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Stage, Layer, Rect, Image as KonvaImage } from 'react-konva';
import type Konva from 'konva';
import useImage from 'use-image';
import { useProjectStore } from '../../stores/projectStore';
import CanvasElement from './CanvasElement';
import TransformControls from './TransformControls';
import DrawingTools, { type DrawingTool } from './DrawingTools';
import DrawingToolbar from './DrawingToolbar';
import { useCanvasDragDrop } from '../../hooks/useCanvasDragDrop';
import type { Path, DrawingProperties } from '../../types';
import { useLayerCaching, useThrottledCallback, optimizeStage } from '../../utils/canvasOptimization';

interface CanvasEditorProps {
  pageId: string;
}

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 4.0;
const ZOOM_STEP = 0.1;
const GRID_SIZE = 20;

// Background Image Component
const BackgroundImage: React.FC<{ url: string; width: number; height: number }> = ({ url, width, height }) => {
  const [image] = useImage(url, 'anonymous');
  
  if (!image) return null;
  
  return (
    <KonvaImage
      image={image}
      x={0}
      y={0}
      width={width}
      height={height}
      listening={false}
    />
  );
};

const CanvasEditor: React.FC<CanvasEditorProps> = ({ pageId }) => {
  const stageRef = useRef<Konva.Stage>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mainLayerRef = useRef<Konva.Layer>(null);
  const transformLayerRef = useRef<Konva.Layer>(null);
  
  const [zoom, setZoom] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [isDraggingElement, setIsDraggingElement] = useState(false);
  
  // Drawing state
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [currentTool, setCurrentTool] = useState<DrawingTool>('brush');
  const [brushSize, setBrushSize] = useState(5);
  const [brushColor, setBrushColor] = useState('#000000');
  const [brushOpacity, setBrushOpacity] = useState(1);
  const [currentDrawingPaths, setCurrentDrawingPaths] = useState<Path[]>([]);
  
  const { currentProject, selectedElements, selectElement, clearSelection, addElement, updateElement } = useProjectStore();
  const { isDragging, dragPreview, handleDragMove, handleDragEnd: handleDragDropEnd, createElementFromDrop } = useCanvasDragDrop();
  
  const currentPage = currentProject?.pages.find(p => p.id === pageId);
  
  // Enable layer caching when not editing
  useLayerCaching(mainLayerRef, isDraggingElement || isDrawingMode || selectedElements.length > 0);
  
  // Optimize stage on mount
  useEffect(() => {
    if (stageRef.current) {
      optimizeStage(stageRef.current);
    }
  }, []);
  
  // Update container size on mount and resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);
  
  // Handle zoom with mouse wheel
  const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    
    const stage = stageRef.current;
    if (!stage) return;
    
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;
    
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };
    
    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const newScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, oldScale + direction * ZOOM_STEP));
    
    setZoom(newScale);
    
    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };
    
    setStagePos(newPos);
  }, []);

  // Handle panning with spacebar + drag
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.code === 'Space' && !isPanning) {
      e.preventDefault();
      setIsPanning(true);
      if (containerRef.current) {
        containerRef.current.style.cursor = 'grab';
      }
    }
  }, [isPanning]);
  
  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    if (e.code === 'Space') {
      e.preventDefault();
      setIsPanning(false);
      if (containerRef.current) {
        containerRef.current.style.cursor = 'default';
      }
    }
  }, []);
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);
  
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (isPanning) {
      if (containerRef.current) {
        containerRef.current.style.cursor = 'grabbing';
      }
    } else if (!isDrawingMode) {
      // Click on empty area deselects (only when not in drawing mode)
      const clickedOnEmpty = e.target === e.target.getStage();
      if (clickedOnEmpty) {
        clearSelection();
      }
    }
  }, [isPanning, isDrawingMode, clearSelection]);
  
  const handleMouseUp = useCallback(() => {
    if (isPanning && containerRef.current) {
      containerRef.current.style.cursor = 'grab';
    }
  }, [isPanning]);
  
  const handleDragEnd = useCallback((e: Konva.KonvaEventObject<DragEvent>) => {
    if (isPanning) {
      setStagePos({
        x: e.target.x(),
        y: e.target.y(),
      });
    }
  }, [isPanning]);
  
  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(MAX_ZOOM, prev + ZOOM_STEP));
  }, []);
  
  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(MIN_ZOOM, prev - ZOOM_STEP));
  }, []);
  
  const handleZoomReset = useCallback(() => {
    setZoom(1);
    setStagePos({ x: 0, y: 0 });
  }, []);
  
  // Snap to grid helper
  const snapToGridValue = useCallback((value: number) => {
    if (!snapToGrid) return value;
    return Math.round(value / GRID_SIZE) * GRID_SIZE;
  }, [snapToGrid]);
  
  // Handle drawing path completion
  const handlePathComplete = useCallback((path: Path) => {
    if (!currentPage) return;
    
    // Add path to current drawing element or create new one
    const newPaths = [...currentDrawingPaths, path];
    setCurrentDrawingPaths(newPaths);
    
    // Create or update drawing element
    const existingDrawing = currentPage.elements.find(
      el => el.type === 'drawing' && selectedElements.includes(el.id)
    );
    
    if (existingDrawing) {
      // Update existing drawing
      const props = existingDrawing.properties as DrawingProperties;
      updateElement(pageId, existingDrawing.id, {
        properties: {
          ...props,
          paths: [...props.paths, path],
        },
      });
    } else {
      // Create new drawing element
      const newElement = {
        id: `drawing-${Date.now()}`,
        type: 'drawing' as const,
        x: 0,
        y: 0,
        width: currentPage.width,
        height: currentPage.height,
        rotation: 0,
        zIndex: Math.max(...currentPage.elements.map(el => el.zIndex), 0) + 1,
        opacity: 1,
        locked: false,
        properties: {
          paths: [path],
          strokeColor: brushColor,
          strokeWidth: brushSize,
          opacity: brushOpacity,
        } as DrawingProperties,
      };
      
      addElement(pageId, newElement);
      selectElement(newElement.id);
    }
  }, [currentPage, currentDrawingPaths, selectedElements, pageId, brushColor, brushSize, brushOpacity, addElement, updateElement, selectElement]);
  
  // Toggle drawing mode
  const handleToggleDrawingMode = useCallback(() => {
    setIsDrawingMode(prev => !prev);
    if (!isDrawingMode) {
      clearSelection();
      setCurrentDrawingPaths([]);
    }
  }, [isDrawingMode, clearSelection]);
  
  // Throttled drag over handler for better performance
  const handleDragMoveThrottled = useThrottledCallback(handleDragMove, 16);
  
  // Handle drag over canvas
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    const stage = stageRef.current;
    if (!stage) return;
    
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = (e.clientX - rect.left - stagePos.x) / zoom;
    const y = (e.clientY - rect.top - stagePos.y) / zoom;
    
    handleDragMoveThrottled(snapToGridValue(x), snapToGridValue(y));
  }, [zoom, stagePos, handleDragMoveThrottled, snapToGridValue]);
  
  // Handle drop on canvas
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    const stage = stageRef.current;
    if (!stage || !dragPreview) return;
    
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = snapToGridValue((e.clientX - rect.left - stagePos.x) / zoom);
    const y = snapToGridValue((e.clientY - rect.top - stagePos.y) / zoom);
    
    const newElement = createElementFromDrop(dragPreview.type, x, y, dragPreview.data);
    
    if (newElement.type) {
      addElement(pageId, {
        id: `element-${Date.now()}`,
        ...newElement,
      } as any);
    }
    
    handleDragDropEnd();
  }, [pageId, dragPreview, zoom, stagePos, snapToGridValue, createElementFromDrop, addElement, handleDragDropEnd]);
  
  if (!currentPage) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">No page selected</p>
      </div>
    );
  }
  
  const sortedElements = [...currentPage.elements].sort((a, b) => a.zIndex - b.zIndex);
  
  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-full bg-gray-100 overflow-hidden"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Drawing Toolbar */}
      <DrawingToolbar
        isDrawingMode={isDrawingMode}
        currentTool={currentTool}
        brushSize={brushSize}
        brushColor={brushColor}
        brushOpacity={brushOpacity}
        onToggleDrawingMode={handleToggleDrawingMode}
        onToolChange={setCurrentTool}
        onBrushSizeChange={setBrushSize}
        onBrushColorChange={setBrushColor}
        onBrushOpacityChange={setBrushOpacity}
      />
      
      {/* Zoom toolbar */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-white rounded-lg shadow-lg px-3 py-2">
        <button
          onClick={handleZoomOut}
          className="px-2 py-1 hover:bg-gray-100 rounded transition-colors"
          disabled={zoom <= MIN_ZOOM}
        >
          <span className="text-lg">−</span>
        </button>
        
        <button
          onClick={handleZoomReset}
          className="px-3 py-1 hover:bg-gray-100 rounded transition-colors min-w-[60px]"
        >
          <span className="text-sm font-medium">{Math.round(zoom * 100)}%</span>
        </button>
        
        <button
          onClick={handleZoomIn}
          className="px-2 py-1 hover:bg-gray-100 rounded transition-colors"
          disabled={zoom >= MAX_ZOOM}
        >
          <span className="text-lg">+</span>
        </button>
        
        <div className="w-px h-6 bg-gray-300 mx-1" />
        
        <button
          onClick={() => setSnapToGrid(!snapToGrid)}
          className={`px-3 py-1 rounded transition-colors ${
            snapToGrid ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
          }`}
          title="Toggle snap to grid"
        >
          <span className="text-sm">Grid</span>
        </button>
      </div>
      
      {/* Canvas */}
      <Stage
        ref={stageRef}
        width={containerSize.width}
        height={containerSize.height}
        scaleX={zoom}
        scaleY={zoom}
        x={stagePos.x}
        y={stagePos.y}
        draggable={isPanning}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onDragEnd={handleDragEnd}
      >
        <Layer ref={mainLayerRef}>
          {/* Background Color */}
          <Rect
            x={0}
            y={0}
            width={currentPage.width}
            height={currentPage.height}
            fill={currentPage.backgroundColor}
          />
          
          {/* Background Image */}
          {currentPage.backgroundImage && (
            <BackgroundImage
              url={currentPage.backgroundImage}
              width={currentPage.width}
              height={currentPage.height}
            />
          )}
          
          {/* Elements */}
          {sortedElements.map(element => (
            <CanvasElement
              key={element.id}
              element={element}
              isSelected={selectedElements.includes(element.id)}
              onSelect={() => selectElement(element.id)}
              pageId={pageId}
              snapToGrid={snapToGrid}
              gridSize={GRID_SIZE}
            />
          ))}
          
          {/* Drawing Tools */}
          <DrawingTools
            isDrawing={isDrawingMode}
            currentTool={currentTool}
            brushSize={brushSize}
            brushColor={brushColor}
            brushOpacity={brushOpacity}
            onPathComplete={handlePathComplete}
            stageRef={stageRef}
            pageWidth={currentPage.width}
            pageHeight={currentPage.height}
          />
          
          {/* Drag preview */}
          {isDragging && dragPreview && (
            <Rect
              x={dragPreview.x}
              y={dragPreview.y}
              width={dragPreview.width}
              height={dragPreview.height}
              fill="rgba(59, 130, 246, 0.2)"
              stroke="rgba(59, 130, 246, 0.8)"
              strokeWidth={2}
              dash={[5, 5]}
            />
          )}
        </Layer>
        
        {/* Transform controls layer */}
        <Layer ref={transformLayerRef}>
          {selectedElements.map(elementId => {
            const element = currentPage.elements.find(el => el.id === elementId);
            if (!element) return null;
            
            return (
              <TransformControls
                key={elementId}
                element={element}
                pageId={pageId}
              />
            );
          })}
        </Layer>
      </Stage>
      
      {/* Instructions */}
      {isPanning && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/75 text-white px-4 py-2 rounded-lg text-sm">
          Drag to pan • Release Space to stop
        </div>
      )}
    </div>
  );
};

export default CanvasEditor;
