import { create } from 'zustand';
import type { Project, Page, Element } from '../types';

interface HistoryState {
  project: Project;
  timestamp: number;
}

interface ProjectState {
  // Current state
  currentProject: Project | null;
  selectedElements: string[];
  currentPageId: string | null;
  
  // History for undo/redo
  history: HistoryState[];
  historyIndex: number;
  maxHistorySize: number;
  
  // Actions - Project
  setProject: (project: Project) => void;
  updateProject: (updates: Partial<Project>) => void;
  clearProject: () => void;
  
  // Actions - Pages
  addPage: (page?: Partial<Page>) => void;
  removePage: (pageId: string) => void;
  updatePage: (pageId: string, updates: Partial<Page>) => void;
  duplicatePage: (pageId: string) => void;
  reorderPages: (pageIds: string[]) => void;
  setCurrentPage: (pageId: string) => void;
  
  // Actions - Elements
  addElement: (pageId: string, element: Element) => void;
  removeElement: (pageId: string, elementId: string) => void;
  updateElement: (pageId: string, elementId: string, updates: Partial<Element>) => void;
  duplicateElement: (pageId: string, elementId: string) => void;
  updateElementZIndex: (pageId: string, elementId: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
  
  // Actions - Selection
  selectElement: (elementId: string, multiSelect?: boolean) => void;
  deselectElement: (elementId: string) => void;
  clearSelection: () => void;
  selectMultiple: (elementIds: string[]) => void;
  
  // Actions - History
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  saveToHistory: () => void;
}

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const createDefaultPage = (order: number, overrides?: Partial<Page>): Page => ({
  id: generateId(),
  order,
  width: 1200,
  height: 1600,
  backgroundColor: '#ffffff',
  elements: [],
  ...overrides,
});

export const useProjectStore = create<ProjectState>((set, get) => ({
  // Initial state
  currentProject: null,
  selectedElements: [],
  currentPageId: null,
  history: [],
  historyIndex: -1,
  maxHistorySize: 50,
  
  // Project actions
  setProject: (project) => {
    set({
      currentProject: project,
      currentPageId: project.pages[0]?.id || null,
      selectedElements: [],
      history: [{ project, timestamp: Date.now() }],
      historyIndex: 0,
    });
  },
  
  updateProject: (updates) => {
    const { currentProject } = get();
    if (!currentProject) return;
    
    const updatedProject = {
      ...currentProject,
      ...updates,
      updatedAt: new Date(),
    };
    
    set({ currentProject: updatedProject });
    get().saveToHistory();
  },
  
  clearProject: () => {
    set({
      currentProject: null,
      selectedElements: [],
      currentPageId: null,
      history: [],
      historyIndex: -1,
    });
  },
  
  // Page actions
  addPage: (pageOverrides) => {
    const { currentProject } = get();
    if (!currentProject) return;
    
    const newPage = createDefaultPage(currentProject.pages.length, pageOverrides);
    const updatedProject = {
      ...currentProject,
      pages: [...currentProject.pages, newPage],
      updatedAt: new Date(),
    };
    
    set({
      currentProject: updatedProject,
      currentPageId: newPage.id,
    });
    get().saveToHistory();
  },
  
  removePage: (pageId) => {
    const { currentProject, currentPageId } = get();
    if (!currentProject || currentProject.pages.length <= 1) return;
    
    const pageIndex = currentProject.pages.findIndex(p => p.id === pageId);
    if (pageIndex === -1) return;
    
    const updatedPages = currentProject.pages
      .filter(p => p.id !== pageId)
      .map((p, idx) => ({ ...p, order: idx }));
    
    const updatedProject = {
      ...currentProject,
      pages: updatedPages,
      updatedAt: new Date(),
    };
    
    // Update current page if deleted
    let newCurrentPageId = currentPageId;
    if (currentPageId === pageId) {
      newCurrentPageId = updatedPages[Math.max(0, pageIndex - 1)]?.id || null;
    }
    
    set({
      currentProject: updatedProject,
      currentPageId: newCurrentPageId,
      selectedElements: [],
    });
    get().saveToHistory();
  },
  
  updatePage: (pageId, updates) => {
    const { currentProject } = get();
    if (!currentProject) return;
    
    const updatedPages = currentProject.pages.map(page =>
      page.id === pageId ? { ...page, ...updates } : page
    );
    
    const updatedProject = {
      ...currentProject,
      pages: updatedPages,
      updatedAt: new Date(),
    };
    
    set({ currentProject: updatedProject });
    get().saveToHistory();
  },
  
  duplicatePage: (pageId) => {
    const { currentProject } = get();
    if (!currentProject) return;
    
    const pageIndex = currentProject.pages.findIndex(p => p.id === pageId);
    if (pageIndex === -1) return;
    
    const originalPage = currentProject.pages[pageIndex];
    const duplicatedPage: Page = {
      ...originalPage,
      id: generateId(),
      order: pageIndex + 1,
      elements: originalPage.elements.map(el => ({
        ...el,
        id: generateId(),
      })),
    };
    
    const updatedPages = [
      ...currentProject.pages.slice(0, pageIndex + 1),
      duplicatedPage,
      ...currentProject.pages.slice(pageIndex + 1).map(p => ({ ...p, order: p.order + 1 })),
    ];
    
    const updatedProject = {
      ...currentProject,
      pages: updatedPages,
      updatedAt: new Date(),
    };
    
    set({
      currentProject: updatedProject,
      currentPageId: duplicatedPage.id,
    });
    get().saveToHistory();
  },
  
  reorderPages: (pageIds) => {
    const { currentProject } = get();
    if (!currentProject) return;
    
    const pageMap = new Map(currentProject.pages.map(p => [p.id, p]));
    const updatedPages = pageIds
      .map(id => pageMap.get(id))
      .filter((p): p is Page => p !== undefined)
      .map((p, idx) => ({ ...p, order: idx }));
    
    const updatedProject = {
      ...currentProject,
      pages: updatedPages,
      updatedAt: new Date(),
    };
    
    set({ currentProject: updatedProject });
    get().saveToHistory();
  },
  
  setCurrentPage: (pageId) => {
    set({
      currentPageId: pageId,
      selectedElements: [],
    });
  },
  
  // Element actions
  addElement: (pageId, element) => {
    const { currentProject } = get();
    if (!currentProject) return;
    
    const updatedPages = currentProject.pages.map(page =>
      page.id === pageId
        ? { ...page, elements: [...page.elements, element] }
        : page
    );
    
    const updatedProject = {
      ...currentProject,
      pages: updatedPages,
      updatedAt: new Date(),
    };
    
    set({ currentProject: updatedProject });
    get().saveToHistory();
  },
  
  removeElement: (pageId, elementId) => {
    const { currentProject, selectedElements } = get();
    if (!currentProject) return;
    
    const updatedPages = currentProject.pages.map(page =>
      page.id === pageId
        ? { ...page, elements: page.elements.filter(el => el.id !== elementId) }
        : page
    );
    
    const updatedProject = {
      ...currentProject,
      pages: updatedPages,
      updatedAt: new Date(),
    };
    
    set({
      currentProject: updatedProject,
      selectedElements: selectedElements.filter(id => id !== elementId),
    });
    get().saveToHistory();
  },
  
  updateElement: (pageId, elementId, updates) => {
    const { currentProject } = get();
    if (!currentProject) return;
    
    const updatedPages = currentProject.pages.map(page =>
      page.id === pageId
        ? {
            ...page,
            elements: page.elements.map(el =>
              el.id === elementId ? { ...el, ...updates } : el
            ),
          }
        : page
    );
    
    const updatedProject = {
      ...currentProject,
      pages: updatedPages,
      updatedAt: new Date(),
    };
    
    set({ currentProject: updatedProject });
    get().saveToHistory();
  },
  
  duplicateElement: (pageId, elementId) => {
    const { currentProject } = get();
    if (!currentProject) return;
    
    const page = currentProject.pages.find(p => p.id === pageId);
    if (!page) return;
    
    const element = page.elements.find(el => el.id === elementId);
    if (!element) return;
    
    const duplicatedElement: Element = {
      ...element,
      id: generateId(),
      x: element.x + 20,
      y: element.y + 20,
      zIndex: Math.max(...page.elements.map(el => el.zIndex), 0) + 1,
    };
    
    get().addElement(pageId, duplicatedElement);
  },
  
  updateElementZIndex: (pageId, elementId, direction) => {
    const { currentProject } = get();
    if (!currentProject) return;
    
    const page = currentProject.pages.find(p => p.id === pageId);
    if (!page) return;
    
    const elementIndex = page.elements.findIndex(el => el.id === elementId);
    if (elementIndex === -1) return;
    
    const sortedElements = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);
    const currentElement = sortedElements.find(el => el.id === elementId);
    if (!currentElement) return;
    
    let newZIndex = currentElement.zIndex;
    
    switch (direction) {
      case 'up':
        newZIndex = currentElement.zIndex + 1;
        break;
      case 'down':
        newZIndex = Math.max(0, currentElement.zIndex - 1);
        break;
      case 'top':
        newZIndex = Math.max(...page.elements.map(el => el.zIndex)) + 1;
        break;
      case 'bottom':
        newZIndex = 0;
        break;
    }
    
    get().updateElement(pageId, elementId, { zIndex: newZIndex });
  },
  
  // Selection actions
  selectElement: (elementId, multiSelect = false) => {
    const { selectedElements } = get();
    
    if (multiSelect) {
      if (selectedElements.includes(elementId)) {
        set({ selectedElements: selectedElements.filter(id => id !== elementId) });
      } else {
        set({ selectedElements: [...selectedElements, elementId] });
      }
    } else {
      set({ selectedElements: [elementId] });
    }
  },
  
  deselectElement: (elementId) => {
    const { selectedElements } = get();
    set({ selectedElements: selectedElements.filter(id => id !== elementId) });
  },
  
  clearSelection: () => {
    set({ selectedElements: [] });
  },
  
  selectMultiple: (elementIds) => {
    set({ selectedElements: elementIds });
  },
  
  // History actions
  saveToHistory: () => {
    const { currentProject, history, historyIndex, maxHistorySize } = get();
    if (!currentProject) return;
    
    // Remove any history after current index (when making changes after undo)
    const newHistory = history.slice(0, historyIndex + 1);
    
    // Add new state
    newHistory.push({
      project: currentProject,
      timestamp: Date.now(),
    });
    
    // Limit history size
    const trimmedHistory = newHistory.slice(-maxHistorySize);
    
    set({
      history: trimmedHistory,
      historyIndex: trimmedHistory.length - 1,
    });
  },
  
  undo: () => {
    const { history, historyIndex } = get();
    
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const previousState = history[newIndex];
      
      set({
        currentProject: previousState.project,
        historyIndex: newIndex,
        selectedElements: [],
      });
    }
  },
  
  redo: () => {
    const { history, historyIndex } = get();
    
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      const nextState = history[newIndex];
      
      set({
        currentProject: nextState.project,
        historyIndex: newIndex,
        selectedElements: [],
      });
    }
  },
  
  canUndo: () => {
    const { historyIndex } = get();
    return historyIndex > 0;
  },
  
  canRedo: () => {
    const { history, historyIndex } = get();
    return historyIndex < history.length - 1;
  },
}));
