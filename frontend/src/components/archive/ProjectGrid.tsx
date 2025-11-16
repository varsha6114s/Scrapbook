import React from 'react';
import { ProjectCard } from './ProjectCard';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import type { Project } from '../../types';

interface ProjectGridProps {
  projects: Project[];
  loading?: boolean;
  onProjectClick: (project: Project) => void;
  onProjectAction?: (
    project: Project,
    action: 'open' | 'duplicate' | 'rename' | 'delete' | 'share'
  ) => void;
}

export const ProjectGrid: React.FC<ProjectGridProps> = ({
  projects,
  loading = false,
  onProjectClick,
  onProjectAction,
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <svg
          className="w-16 h-16 text-gray-400 mb-4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No projects found
        </h3>
        <p className="text-gray-500">
          Create your first scrapbook to get started
        </p>
      </div>
    );
  }

  return (
    <div
      className="
        grid
        grid-cols-1
        sm:grid-cols-2
        md:grid-cols-3
        lg:grid-cols-4
        xl:grid-cols-5
        gap-6
        p-6
      "
    >
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          onClick={() => onProjectClick(project)}
          onAction={
            onProjectAction
              ? (action) => onProjectAction(project, action)
              : undefined
          }
        />
      ))}
    </div>
  );
};
