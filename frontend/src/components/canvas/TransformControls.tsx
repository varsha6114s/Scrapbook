import React, { useRef, useEffect, useState } from 'react';
import { Transformer, Circle, Group, Text as KonvaText } from 'react-konva';
import type Konva from 'konva';
import { useProjectStore } from '../../stores/projectStore';
import type { Element } from '../../types';

interface TransformControlsProps {
  element: Element;
  pageId: string;
}

const TransformControls: React.FC<TransformControlsProps> = ({ element, pageId }) => {
  const transformerRef = useRef<Konva.Transformer>(null);
  const [dimensions, setDimensions] = useState({ width: element.width, height: element.height });
  const [isTransforming, setIsTransforming] = useState(false);
  
  const { updateElement } = useProjectStore();
  
  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;
    
    // Find the element node by ID
    const stage = transformer.getStage();
    if (!stage) return;
    
    const elementNode = stage.findOne(`#element-${element.id}`);
    if (elementNode) {
      transformer.nodes([elementNode]);
      transformer.getLayer()?.batchDraw();
    }
  }, [element.id]);
  
  const handleTransformStart = () => {
    setIsTransforming(true);
  };
  
  const handleTransform = (e: Konva.KonvaEventObject<Event>) => {
    const node = e.target;
    
    // Update dimensions during transform
    const scaleX = node.scaleX();
    
    // Lock aspect ratio when shift key is pressed
    if (e.evt && 'shiftKey' in e.evt && e.evt.shiftKey) {
      const aspectRatio = element.width / element.height;
      const newWidth = node.width() * scaleX;
      const newHeight = newWidth / aspectRatio;
      
      node.scaleY(newHeight / node.height());
    }
    
    setDimensions({
      width: Math.max(10, node.width() * scaleX),
      height: Math.max(10, node.height() * node.scaleY()),
    });
  };
  
  const handleTransformEnd = (e: Konva.KonvaEventObject<Event>) => {
    const node = e.target;
    
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    
    // Reset scale and apply to width/height
    node.scaleX(1);
    node.scaleY(1);
    
    const newWidth = Math.max(10, node.width() * scaleX);
    const newHeight = Math.max(10, node.height() * scaleY);
    
    updateElement(pageId, element.id, {
      x: node.x(),
      y: node.y(),
      width: newWidth,
      height: newHeight,
      rotation: node.rotation(),
    });
    
    setIsTransforming(false);
  };
  
  if (element.locked) {
    return null;
  }
  
  return (
    <>
      <Transformer
        ref={transformerRef}
        rotateEnabled={true}
        enabledAnchors={[
          'top-left',
          'top-right',
          'bottom-left',
          'bottom-right',
          'middle-left',
          'middle-right',
          'top-center',
          'bottom-center',
        ]}
        boundBoxFunc={(oldBox, newBox) => {
          // Limit minimum size
          if (newBox.width < 10 || newBox.height < 10) {
            return oldBox;
          }
          return newBox;
        }}
        keepRatio={false}
        onTransformStart={handleTransformStart}
        onTransform={handleTransform}
        onTransformEnd={handleTransformEnd}
        rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
        rotationSnapTolerance={5}
      />
      
      {/* Display dimensions during resize */}
      {isTransforming && (
        <Group
          x={element.x + element.width / 2}
          y={element.y - 30}
        >
          <KonvaText
            text={`${Math.round(dimensions.width)} × ${Math.round(dimensions.height)}px`}
            fontSize={12}
            fill="#ffffff"
            padding={4}
            align="center"
          />
        </Group>
      )}
      
      {/* Lock indicator */}
      {element.locked && (
        <Circle
          x={element.x + element.width - 10}
          y={element.y + 10}
          radius={8}
          fill="#ef4444"
          stroke="#ffffff"
          strokeWidth={2}
        />
      )}
    </>
  );
};

export default TransformControls;
