import { useEffect, useState, lazy, Suspense } from 'react';
import { MainLayout } from './components/layout/MainLayout';
import { Sidebar } from './components/layout/Sidebar';
import { useProjectStore } from './stores/projectStore';
import { createMockProject } from './utils/mockData';
import type { Asset } from './types/api';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import './App.css';

// Lazy load heavy components
const CanvasEditor = lazy(() => import('./components/canvas/CanvasEditor').then(m => ({ default: m.default })));
const StyleEditor = lazy(() => import('./components/canvas/StyleEditor').then(m => ({ default: m.StyleEditor })));
const PageThumbnailSidebar = lazy(() => import('./components/pages/PageThumbnailSidebar').then(m => ({ default: m.PageThumbnailSidebar })));
const PageOperations = lazy(() => import('./components/pages/PageOperations').then(m => ({ default: m.PageOperations })));
const PageNavigation = lazy(() => import('./components/pages/PageNavigation').then(m => ({ default: m.PageNavigation })));
const AIPanel = lazy(() => import('./components/ai/AIPanel').then(m => ({ default: m.AIPanel })));
const SuggestionsPanel = lazy(() => import('./components/ai/SuggestionsPanel').then(m => ({ default: m.SuggestionsPanel })));

function App() {
  console.log('App component rendering...');
  const { currentProject, currentPageId, setProject } = useProjectStore();
  console.log('Current project:', currentProject);
  const [mockAssets] = useState<Asset[]>([
    {
      id: '1',
      userId: 'user-1',
      filename: 'sample1.jpg',
      originalFilename: 'sample1.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 1024000,
      width: 800,
      height: 600,
      s3Key: 'assets/sample1.jpg',
      s3Url: 'https://via.placeholder.com/800x600/FF6B6B/FFFFFF?text=Sample+1',
      thumbnailUrl: 'https://via.placeholder.com/200x200/FF6B6B/FFFFFF?text=Sample+1',
      createdAt: new Date(),
    },
    {
      id: '2',
      userId: 'user-1',
      filename: 'sample2.jpg',
      originalFilename: 'sample2.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 1024000,
      width: 800,
      height: 600,
      s3Key: 'assets/sample2.jpg',
      s3Url: 'https://via.placeholder.com/800x600/4ECDC4/FFFFFF?text=Sample+2',
      thumbnailUrl: 'https://via.placeholder.com/200x200/4ECDC4/FFFFFF?text=Sample+2',
      createdAt: new Date(),
    },
    {
      id: '3',
      userId: 'user-1',
      filename: 'sample3.jpg',
      originalFilename: 'sample3.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 1024000,
      width: 800,
      height: 600,
      s3Key: 'assets/sample3.jpg',
      s3Url: 'https://via.placeholder.com/800x600/FFD93D/FFFFFF?text=Sample+3',
      thumbnailUrl: 'https://via.placeholder.com/200x200/FFD93D/FFFFFF?text=Sample+3',
      createdAt: new Date(),
    },
    {
      id: '4',
      userId: 'user-1',
      filename: 'sample4.jpg',
      originalFilename: 'sample4.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 1024000,
      width: 800,
      height: 600,
      s3Key: 'assets/sample4.jpg',
      s3Url: 'https://via.placeholder.com/800x600/6BCB77/FFFFFF?text=Sample+4',
      thumbnailUrl: 'https://via.placeholder.com/200x200/6BCB77/FFFFFF?text=Sample+4',
      createdAt: new Date(),
    },
    {
      id: '5',
      userId: 'user-1',
      filename: 'sample5.jpg',
      originalFilename: 'sample5.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 1024000,
      width: 800,
      height: 600,
      s3Key: 'assets/sample5.jpg',
      s3Url: 'https://via.placeholder.com/800x600/9B59B6/FFFFFF?text=Sample+5',
      thumbnailUrl: 'https://via.placeholder.com/200x200/9B59B6/FFFFFF?text=Sample+5',
      createdAt: new Date(),
    },
    {
      id: '6',
      userId: 'user-1',
      filename: 'sample6.jpg',
      originalFilename: 'sample6.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 1024000,
      width: 800,
      height: 600,
      s3Key: 'assets/sample6.jpg',
      s3Url: 'https://via.placeholder.com/800x600/E74C3C/FFFFFF?text=Sample+6',
      thumbnailUrl: 'https://via.placeholder.com/200x200/E74C3C/FFFFFF?text=Sample+6',
      createdAt: new Date(),
    },
  ]);

  useEffect(() => {
    // Initialize with mock project
    if (!currentProject) {
      setProject(createMockProject());
    }
  }, [currentProject, setProject]);

  if (!currentProject) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  // Use current page or fallback to first page
  const activePageId = currentPageId || currentProject.pages[0]?.id;

  return (
    <div className="w-screen h-screen flex flex-col">
      <header className="bg-gray-800 text-white p-4">
        <h1 className="text-2xl font-bold">AI Scrapbook Builder - AI Layout Generator Demo</h1>
        <p className="text-sm text-gray-300 mt-1">
          Use the AI Panel in the right sidebar to generate layouts • Select 3-6 images and click Generate
        </p>
      </header>
      
      <main className="flex-1 overflow-hidden">
        <Suspense fallback={
          <div className="flex items-center justify-center h-full">
            <LoadingSpinner size="lg" />
          </div>
        }>
          <MainLayout
            leftSidebar={
              <div className="h-full flex flex-col gap-4 p-4">
                <Suspense fallback={<LoadingSpinner />}>
                  <PageThumbnailSidebar />
                  <PageOperations />
                </Suspense>
              </div>
            }
            rightSidebar={
              <div className="h-full flex flex-col gap-4 p-4 overflow-y-auto">
                <Suspense fallback={<LoadingSpinner />}>
                  <AIPanel assets={mockAssets} />
                  <Sidebar title="Style Editor" position="right">
                    <StyleEditor />
                  </Sidebar>
                </Suspense>
              </div>
            }
          >
            <div className="relative h-full">
              <Suspense fallback={
                <div className="flex items-center justify-center h-full">
                  <LoadingSpinner size="lg" />
                </div>
              }>
                <CanvasEditor pageId={activePageId} />
                <PageNavigation />
              </Suspense>
            </div>
          </MainLayout>
          
          {/* Smart Suggestions Panel - Floating */}
          <Suspense fallback={null}>
            <SuggestionsPanel />
          </Suspense>
        </Suspense>
      </main>
    </div>
  );
}

export default App;
