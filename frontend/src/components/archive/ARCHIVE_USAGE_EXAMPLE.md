# Project Archive System - Usage Guide

## Overview

The Project Archive System provides a complete solution for browsing, filtering, and managing scrapbook projects. It includes:

- **ProjectArchive**: Main component that orchestrates all archive functionality
- **ProjectGrid**: Responsive grid layout for project cards
- **ProjectCard**: Individual project card with hover effects and action menu
- **FilterBar**: Search, tag filtering, and sorting controls
- **ProjectPreviewModal**: Quick preview of project pages
- **Action Modals**: Rename, Delete, Duplicate, and Share modals

## Basic Usage

```tsx
import { ProjectArchive } from './components/archive';
import { apiClient } from './services/api';
import type { Project } from './types';

function ArchivePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const response = await apiClient.getProjects();
      setProjects(response.projects);
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenProject = (project: Project) => {
    // Navigate to editor with project
    window.location.href = `/editor/${project.id}`;
  };

  const handleUpdateProject = async (projectId: string, updates: Partial<Project>) => {
    await apiClient.updateProject(projectId, updates);
    await loadProjects(); // Refresh list
  };

  const handleDeleteProject = async (projectId: string) => {
    await apiClient.deleteProject(projectId);
    await loadProjects(); // Refresh list
  };

  const handleDuplicateProject = async (projectId: string) => {
    const result = await apiClient.duplicateProject(projectId);
    await loadProjects(); // Refresh list
    return result.project;
  };

  const handleCreateShare = async (projectId: string) => {
    const result = await apiClient.createShare({ projectId });
    return {
      token: result.token,
      viewCount: result.viewCount,
    };
  };

  const handleRevokeShare = async (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (project?.metadata.shareToken) {
      await apiClient.revokeShare(project.metadata.shareToken);
    }
  };

  return (
    <ProjectArchive
      projects={projects}
      loading={loading}
      onOpenProject={handleOpenProject}
      onUpdateProject={handleUpdateProject}
      onDeleteProject={handleDeleteProject}
      onDuplicateProject={handleDuplicateProject}
      onCreateShare={handleCreateShare}
      onRevokeShare={handleRevokeShare}
    />
  );
}
```

## Features

### 1. Project Grid View
- Responsive grid layout (1-5 columns based on screen size)
- Project cards with cover images
- Metadata display (date, page count, tags)
- Hover effects with scale and glow animations

### 2. Filtering and Search
- Real-time search by title, description, or tags
- Tag filtering (travel, friends, art, moodboard, custom)
- Multiple tag selection
- Results count display
- Clear all filters button

### 3. Sorting
- Sort by: Date Created, Last Modified, Title
- Toggle ascending/descending order
- Visual sort direction indicator

### 4. Quick Preview
- Click any project card to open preview modal
- View first 3 pages of the project
- Navigate between preview pages
- Display project metadata and tags
- "Open Project" button to edit

### 5. Project Actions
Each project card has an action menu with:

#### Open
- Opens the project in the editor

#### Duplicate
- Creates a copy of the project
- Confirmation modal before duplicating
- New project named "{Original Title} (Copy)"

#### Rename
- Inline editing modal
- Validation (non-empty, max 100 characters)
- Real-time error feedback

#### Share
- Generate shareable public link
- Copy link to clipboard
- View count tracking
- Revoke link functionality
- Shows what viewers can do

#### Delete
- Confirmation modal with warning
- Permanent deletion notice
- Cannot be undone

## Component Props

### ProjectArchive

```typescript
interface ProjectArchiveProps {
  projects: Project[];              // Array of projects to display
  loading?: boolean;                // Show loading state
  onCreateProject?: () => void;     // Handler for "New Project" button
  onOpenProject: (project: Project) => void;  // Required: Open project in editor
  onUpdateProject?: (projectId: string, updates: Partial<Project>) => Promise<void>;
  onDeleteProject?: (projectId: string) => Promise<void>;
  onDuplicateProject?: (projectId: string) => Promise<Project>;
  onCreateShare?: (projectId: string) => Promise<{ token: string; viewCount: number }>;
  onRevokeShare?: (projectId: string) => Promise<void>;
}
```

## Styling

The archive system uses the glassmorphism design system with:
- Backdrop blur effects
- Transparent backgrounds with borders
- Smooth transitions and animations
- Hover effects with scale and glow
- Pastel color palette (primary-50 to primary-500)

## Responsive Design

- **Mobile (< 640px)**: 1 column
- **Tablet (640px - 768px)**: 2 columns
- **Desktop (768px - 1024px)**: 3 columns
- **Large Desktop (1024px - 1280px)**: 4 columns
- **XL Desktop (> 1280px)**: 5 columns

## Accessibility

- Keyboard navigation support
- ARIA labels on interactive elements
- Focus states on all interactive elements
- Screen reader friendly
- Escape key closes modals

## Performance

- Memoized filtering and sorting
- Debounced search input
- Lazy loading of project images
- Optimized re-renders with React.memo
- Virtual scrolling for large project lists (future enhancement)

## Integration with Backend

The archive system expects the following API endpoints:

```typescript
// Get all projects
GET /api/projects
Response: { projects: Project[], total: number }

// Update project
PUT /api/projects/:id
Body: Partial<Project>
Response: { project: Project }

// Delete project
DELETE /api/projects/:id
Response: void

// Duplicate project
POST /api/projects/:id/duplicate
Response: { project: Project }

// Create share link
POST /api/share/create
Body: { projectId: string }
Response: { token: string, url: string, viewCount: number }

// Revoke share link
DELETE /api/share/:token
Response: { success: boolean }
```

## Future Enhancements

- Bulk operations (select multiple projects)
- Drag and drop to reorder
- Custom sorting options
- Advanced filters (date range, page count)
- Export multiple projects
- Project templates
- Collaborative features
- Activity timeline
