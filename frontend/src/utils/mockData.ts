import type { Project, Page, Element } from '../types';
import { DEFAULT_FILTERS } from '../types/project';

export const createMockProject = (): Project => {
  const mockPage: Page = {
    id: 'page-1',
    order: 0,
    width: 1200,
    height: 1600,
    backgroundColor: '#ffffff',
    elements: [
      {
        id: 'element-1',
        type: 'text',
        x: 100,
        y: 100,
        width: 300,
        height: 60,
        rotation: 0,
        zIndex: 1,
        opacity: 1,
        locked: false,
        properties: {
          content: 'Welcome to Canvas Editor',
          fontFamily: 'Arial',
          fontSize: 32,
          fontWeight: 'bold',
          color: '#1f2937',
          align: 'left',
          lineHeight: 1.2,
        },
      } as Element,
      {
        id: 'element-2',
        type: 'text',
        x: 100,
        y: 200,
        width: 400,
        height: 100,
        rotation: 0,
        zIndex: 2,
        opacity: 1,
        locked: false,
        properties: {
          content: 'Drag elements, resize, rotate, and more!',
          fontFamily: 'Arial',
          fontSize: 24,
          fontWeight: 'normal',
          color: '#6b7280',
          align: 'left',
          lineHeight: 1.4,
        },
      } as Element,
      {
        id: 'element-3',
        type: 'image',
        x: 600,
        y: 100,
        width: 400,
        height: 300,
        rotation: 0,
        zIndex: 3,
        opacity: 1,
        locked: false,
        properties: {
          assetId: 'sample-image',
          url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
          filters: { ...DEFAULT_FILTERS },
        },
      } as Element,
    ],
  };

  return {
    id: 'project-1',
    userId: 'user-1',
    title: 'My Scrapbook',
    description: 'A beautiful scrapbook project',
    tags: ['demo', 'test'],
    coverImageUrl: '',
    pages: [mockPage],
    metadata: {
      version: 1,
      lastEditedPage: 0,
      totalAssets: 0,
      totalSize: 0,
      viewCount: 0,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};
