import React, { useState, useEffect, useMemo } from 'react';
import { ProjectGrid } from './ProjectGrid';
import { FilterBar } from './FilterBar';
import type { SortOption, SortOrder } from './FilterBar';
import { ProjectPreviewModal } from './ProjectPreviewModal';
import { RenameProjectModal } from './RenameProjectModal';
import { DeleteProjectModal } from './DeleteProjectModal';
import { DuplicateProjectModal } from './DuplicateProjectModal';
import { ShareProjectModal } from './ShareProjectModal';
import { Button } from '../ui/Button';
import { SimpleToast } from '../ui/SimpleToast';
import type { Project } from '../../types';

interface ProjectArchiveProps {
  projects: Project[];
  loading?: boolean;
  onCreateProject?: () => void;
  onOpenProject: (project: Project) => void;
  onUpdateProject?: (projectId: string, updates: Partial<Project>) => Promise<void>;
  onDeleteProject?: (projectId: string) => Promise<void>;
  onDuplicateProject?: (projectId: string) => Promise<Project>;
  onCreateShare?: (projectId: string) => Promise<{ token: string; viewCount: number }>;
  onRevokeShare?: (projectId: string) => Promise<void>;
}

export const ProjectArchive: React.FC<ProjectArchiveProps> = ({
  projects,
  loading = false,
  onCreateProject,
  onOpenProject,
  onUpdateProject,
  onDeleteProject,
  onDuplicateProject,
  onCreateShare,
  onRevokeShare,
}) => {
  // Filter and sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('lastModified');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Modal state
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const [renameProject, setRenameProject] = useState<Project | null>(null);
  const [deleteProject, setDeleteProject] = useState<Project | null>(null);
  const [duplicateProject, setDuplicateProject] = useState<Project | null>(null);
  const [shareProject, setShareProject] = useState<Project | null>(null);

  // Action loading states
  const [actionLoading, setActionLoading] = useState(false);

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Filter and sort projects
  const filteredAndSortedProjects = useMemo(() => {
    let filtered = [...projects];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (project) =>
          project.title.toLowerCase().includes(query) ||
          project.description?.toLowerCase().includes(query) ||
          project.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    // Apply tag filter
    if (selectedTags.length > 0) {
      filtered = filtered.filter((project) =>
        selectedTags.some((tag) => project.tags.includes(tag))
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'date':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'lastModified':
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [projects, searchQuery, selectedTags, sortBy, sortOrder]);

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleProjectAction = async (
    project: Project,
    action: 'open' | 'duplicate' | 'rename' | 'delete' | 'share'
  ) => {
    switch (action) {
      case 'open':
        onOpenProject(project);
        break;
      case 'duplicate':
        setDuplicateProject(project);
        break;
      case 'rename':
        setRenameProject(project);
        break;
      case 'delete':
        setDeleteProject(project);
        break;
      case 'share':
        setShareProject(project);
        break;
    }
  };

  const handleRename = async (newTitle: string) => {
    if (!renameProject || !onUpdateProject) return;

    setActionLoading(true);
    try {
      await onUpdateProject(renameProject.id, { title: newTitle });
      setToast({ message: 'Project renamed successfully', type: 'success' });
      setRenameProject(null);
    } catch (error) {
      setToast({ message: 'Failed to rename project', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteProject || !onDeleteProject) return;

    setActionLoading(true);
    try {
      await onDeleteProject(deleteProject.id);
      setToast({ message: 'Project deleted successfully', type: 'success' });
      setDeleteProject(null);
    } catch (error) {
      setToast({ message: 'Failed to delete project', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDuplicate = async () => {
    if (!duplicateProject || !onDuplicateProject) return;

    setActionLoading(true);
    try {
      await onDuplicateProject(duplicateProject.id);
      setToast({ message: 'Project duplicated successfully', type: 'success' });
      setDuplicateProject(null);
    } catch (error) {
      setToast({ message: 'Failed to duplicate project', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateShare = async () => {
    if (!shareProject || !onCreateShare) return;

    setActionLoading(true);
    try {
      const shareData = await onCreateShare(shareProject.id);
      // Update the project with share token
      if (onUpdateProject) {
        await onUpdateProject(shareProject.id, {
          metadata: {
            ...shareProject.metadata,
            shareToken: shareData.token,
            viewCount: shareData.viewCount,
          },
        });
      }
      setToast({ message: 'Share link created successfully', type: 'success' });
    } catch (error) {
      setToast({ message: 'Failed to create share link', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeShare = async () => {
    if (!shareProject || !onRevokeShare) return;

    setActionLoading(true);
    try {
      await onRevokeShare(shareProject.id);
      // Update the project to remove share token
      if (onUpdateProject) {
        await onUpdateProject(shareProject.id, {
          metadata: {
            ...shareProject.metadata,
            shareToken: undefined,
          },
        });
      }
      setToast({ message: 'Share link revoked successfully', type: 'success' });
      setShareProject(null);
    } catch (error) {
      setToast({ message: 'Failed to revoke share link', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100">
      {/* Header */}
      <header className="bg-white/40 backdrop-blur-md border-b border-white/30 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Projects</h1>
            <p className="text-gray-600 mt-1">
              Browse and manage your scrapbook projects
            </p>
          </div>
          {onCreateProject && (
            <Button
              variant="primary"
              onClick={onCreateProject}
              glow
              icon={
                <svg
                  className="w-5 h-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M12 4v16m8-8H4" />
                </svg>
              }
            >
              New Project
            </Button>
          )}
        </div>
      </header>

      {/* Filter Bar */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTags={selectedTags}
        onTagToggle={handleTagToggle}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={(newSortBy, newSortOrder) => {
          setSortBy(newSortBy);
          setSortOrder(newSortOrder);
        }}
        resultCount={filteredAndSortedProjects.length}
        totalCount={projects.length}
      />

      {/* Project Grid */}
      <ProjectGrid
        projects={filteredAndSortedProjects}
        loading={loading}
        onProjectClick={setPreviewProject}
        onProjectAction={handleProjectAction}
      />

      {/* Modals */}
      {previewProject && (
        <ProjectPreviewModal
          isOpen={true}
          onClose={() => setPreviewProject(null)}
          project={previewProject}
          onOpenProject={() => {
            onOpenProject(previewProject);
            setPreviewProject(null);
          }}
        />
      )}

      {renameProject && (
        <RenameProjectModal
          isOpen={true}
          onClose={() => setRenameProject(null)}
          currentTitle={renameProject.title}
          onRename={handleRename}
          loading={actionLoading}
        />
      )}

      {deleteProject && (
        <DeleteProjectModal
          isOpen={true}
          onClose={() => setDeleteProject(null)}
          projectTitle={deleteProject.title}
          onConfirm={handleDelete}
          loading={actionLoading}
        />
      )}

      {duplicateProject && (
        <DuplicateProjectModal
          isOpen={true}
          onClose={() => setDuplicateProject(null)}
          projectTitle={duplicateProject.title}
          onConfirm={handleDuplicate}
          loading={actionLoading}
        />
      )}

      {shareProject && (
        <ShareProjectModal
          isOpen={true}
          onClose={() => setShareProject(null)}
          projectTitle={shareProject.title}
          shareToken={shareProject.metadata.shareToken}
          viewCount={shareProject.metadata.viewCount}
          onCreateShare={handleCreateShare}
          onRevokeShare={handleRevokeShare}
          loading={actionLoading}
        />
      )}

      {/* Toast */}
      {toast && (
        <SimpleToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
