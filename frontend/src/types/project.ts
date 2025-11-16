// Project-related types and interfaces

export type ElementType = 'image' | 'text' | 'sticker' | 'video' | 'drawing';

export type AnimationType = 'sparkle' | 'bounce' | 'glow' | 'fade' | 'slide';

export type AnimationTrigger = 'load' | 'hover' | 'click';

export type FilterType = 'vintage' | 'blackAndWhite' | 'sepia' | 'vibrant' | 'none';

export type TextAlign = 'left' | 'center' | 'right';

export type FontWeight = 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';

export interface ImageFilters {
  brightness: number; // 0-2, default 1
  contrast: number; // 0-2, default 1
  saturation: number; // 0-2, default 1
  blur: number; // 0-20, default 0
  preset?: FilterType;
}

// Default filter values
export const DEFAULT_FILTERS: ImageFilters = {
  brightness: 1,
  contrast: 1,
  saturation: 1,
  blur: 0,
  preset: 'none',
};

export interface CropData {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ShadowEffect {
  offsetX: number;
  offsetY: number;
  blur: number;
  color: string;
}

export interface BorderStyle {
  width: number;
  color: string;
  style: 'solid' | 'dashed' | 'dotted' | 'none';
}

export interface BackgroundStyle {
  color?: string;
}

export interface ImageProperties {
  assetId: string;
  url: string;
  filters: ImageFilters;
  crop?: CropData;
  shadow?: ShadowEffect;
}

export interface TextProperties {
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: FontWeight;
  color: string;
  align: TextAlign;
  lineHeight: number;
}

export interface Path {
  points: number[];
  strokeColor: string;
  strokeWidth: number;
}

export interface DrawingProperties {
  paths: Path[];
  strokeColor: string;
  strokeWidth: number;
  opacity: number;
}

export interface StickerProperties {
  assetId: string;
  url: string;
  shadow?: ShadowEffect;
}

export interface VideoProperties {
  assetId: string;
  url: string;
  thumbnailUrl?: string;
  duration?: number;
}

export interface Animation {
  type: AnimationType;
  duration: number;
  delay: number;
  easing: string;
  trigger: AnimationTrigger;
}

export interface Element {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  opacity: number;
  locked: boolean;
  animation?: Animation;
  border?: BorderStyle;
  background?: BackgroundStyle;
  properties: ImageProperties | TextProperties | DrawingProperties | StickerProperties | VideoProperties;
}

export interface Page {
  id: string;
  order: number;
  width: number;
  height: number;
  backgroundColor: string;
  backgroundImage?: string;
  elements: Element[];
}

export interface ProjectMetadata {
  version: number;
  lastEditedPage: number;
  totalAssets: number;
  totalSize: number;
  viewCount: number;
  shareToken?: string;
}

export interface Project {
  id: string;
  userId: string;
  title: string;
  description?: string;
  tags: string[];
  coverImageUrl: string;
  pages: Page[];
  metadata: ProjectMetadata;
  createdAt: Date;
  updatedAt: Date;
  syncedAt?: Date;
}

// Helper type guards
export function isImageElement(element: Element): element is Element & { properties: ImageProperties } {
  return element.type === 'image';
}

export function isTextElement(element: Element): element is Element & { properties: TextProperties } {
  return element.type === 'text';
}

export function isDrawingElement(element: Element): element is Element & { properties: DrawingProperties } {
  return element.type === 'drawing';
}

export function isStickerElement(element: Element): element is Element & { properties: StickerProperties } {
  return element.type === 'sticker';
}

export function isVideoElement(element: Element): element is Element & { properties: VideoProperties } {
  return element.type === 'video';
}
