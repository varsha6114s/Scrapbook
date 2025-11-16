import { Pool } from 'pg';
import {
  ProjectModel,
  ProjectResponse,
  ProjectListItem,
} from '../models/Project.model.js';
import { VersionModel } from '../models/Version.model.js';
import { cacheService } from './cache.service.js';

export interface CreateProjectInput {
  title: string;
  description?: string;
  tags?: string[];
  cover_image_url?: string;
  project_data: any;
  metadata?: any;
}

export interface UpdateProjectInput {
  title?: string;
  description?: string;
  tags?: string[];
  cover_image_url?: string;
  project_data?: any;
  metadata?: any;
  createVersion?: boolean; // Flag to indicate manual save
}

export interface ListProjectsOptions {
  limit?: number;
  offset?: number;
}

export interface ListProjectsResponse {
  projects: ProjectListItem[];
  total: number;
  limit: number;
  offset: number;
}

const MAX_VERSIONS_PER_PROJECT = 10;

export class ProjectService {
  private projectModel: ProjectModel;
  private versionModel: VersionModel;

  constructor(pool: Pool) {
    this.projectModel = new ProjectModel(pool);
    this.versionModel = new VersionModel(pool);
  }

  /**
   * Create a new project
   */
  async createProject(
    userId: string,
    input: CreateProjectInput
  ): Promise<ProjectResponse> {
    // Validate input
    this.validateProjectInput(input);

    // Create project
    const project = await this.projectModel.create({
      user_id: userId,
      title: input.title.trim(),
      description: input.description?.trim(),
      tags: input.tags || [],
      cover_image_url: input.cover_image_url,
      project_data: input.project_data,
      metadata: input.metadata || {},
    });

    // Invalidate project list cache for this user
    await cacheService.deletePattern(`projects:list:${userId}:*`);

    return project;
  }

  /**
   * Get a project by ID
   */
  async getProject(
    projectId: string,
    userId: string
  ): Promise<ProjectResponse> {
    const project = await this.projectModel.findByIdAndUserId(
      projectId,
      userId
    );

    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  }

  /**
   * List all projects for a user
   */
  async listProjects(
    userId: string,
    options: ListProjectsOptions = {}
  ): Promise<ListProjectsResponse> {
    const limit = Math.min(options.limit || 20, 100); // Max 100 per page
    const offset = options.offset || 0;

    // Check cache first (5 minute TTL)
    const cacheKey = `projects:list:${userId}:${limit}:${offset}`;
    const cachedResult = await cacheService.get<ListProjectsResponse>(cacheKey);
    
    if (cachedResult) {
      console.log('✅ Returning cached project list');
      return cachedResult;
    }

    const { projects, total } = await this.projectModel.findByUserId(
      userId,
      limit,
      offset
    );

    const result = {
      projects,
      total,
      limit,
      offset,
    };

    // Cache for 5 minutes (300 seconds)
    await cacheService.set(cacheKey, result, 300);
    console.log('💾 Cached project list for 5 minutes');

    return result;
  }

  /**
   * Update a project
   */
  async updateProject(
    projectId: string,
    userId: string,
    updates: UpdateProjectInput
  ): Promise<ProjectResponse> {
    // Verify ownership
    await this.verifyProjectOwnership(projectId, userId);

    // Validate updates
    if (updates.title !== undefined) {
      this.validateTitle(updates.title);
    }

    // Check if this is a manual save (should create version)
    const shouldCreateVersion = updates.createVersion === true;

    // Remove createVersion flag from updates
    const { createVersion, ...projectUpdates } = updates;

    // Trim string fields
    const sanitizedUpdates: Omit<UpdateProjectInput, 'createVersion'> = {
      ...projectUpdates,
      title: projectUpdates.title?.trim(),
      description: projectUpdates.description?.trim(),
    };

    // Update project
    const project = await this.projectModel.update(
      projectId,
      userId,
      sanitizedUpdates
    );

    if (!project) {
      throw new Error('Project not found');
    }

    // Create version if this is a manual save
    if (shouldCreateVersion) {
      await this.createVersionForProject(projectId, project);
    }

    // Invalidate project list cache for this user
    await cacheService.deletePattern(`projects:list:${userId}:*`);

    return project;
  }

  /**
   * Create a version for a project (internal helper)
   */
  private async createVersionForProject(
    projectId: string,
    project: ProjectResponse
  ): Promise<void> {
    // Get the next version number
    const latestVersionNumber =
      await this.versionModel.getLatestVersionNumber(projectId);
    const newVersionNumber = latestVersionNumber + 1;

    // Create the version
    await this.versionModel.create({
      project_id: projectId,
      version_number: newVersionNumber,
      project_data: project.project_data,
      thumbnail_url: project.cover_image_url || undefined,
    });

    // Clean up old versions if we exceed the limit
    const versionCount = await this.versionModel.countByProjectId(projectId);
    if (versionCount > MAX_VERSIONS_PER_PROJECT) {
      await this.versionModel.deleteOldestVersions(
        projectId,
        MAX_VERSIONS_PER_PROJECT
      );
    }
  }

  /**
   * Delete a project
   */
  async deleteProject(projectId: string, userId: string): Promise<void> {
    // Verify ownership
    await this.verifyProjectOwnership(projectId, userId);

    // Delete project
    const deleted = await this.projectModel.delete(projectId, userId);

    if (!deleted) {
      throw new Error('Project not found');
    }

    // Invalidate project list cache for this user
    await cacheService.deletePattern(`projects:list:${userId}:*`);
  }

  /**
   * Duplicate a project
   */
  async duplicateProject(
    projectId: string,
    userId: string,
    newTitle?: string
  ): Promise<ProjectResponse> {
    // Verify ownership
    await this.verifyProjectOwnership(projectId, userId);

    // Validate new title if provided
    if (newTitle) {
      this.validateTitle(newTitle);
    }

    // Duplicate project
    const duplicatedProject = await this.projectModel.duplicate(
      projectId,
      userId,
      newTitle?.trim()
    );

    if (!duplicatedProject) {
      throw new Error('Project not found');
    }

    // Invalidate project list cache for this user
    await cacheService.deletePattern(`projects:list:${userId}:*`);

    return duplicatedProject;
  }

  /**
   * Verify project ownership
   */
  async verifyProjectOwnership(
    projectId: string,
    userId: string
  ): Promise<void> {
    const isOwner = await this.projectModel.verifyOwnership(projectId, userId);

    if (!isOwner) {
      throw new Error('Project not found or access denied');
    }
  }

  /**
   * Validate project input
   */
  private validateProjectInput(input: CreateProjectInput): void {
    // Validate title
    this.validateTitle(input.title);

    // Validate project_data exists
    if (!input.project_data) {
      throw new Error('Project data is required');
    }

    // Validate tags
    if (input.tags && input.tags.length > 20) {
      throw new Error('Maximum 20 tags allowed');
    }

    // Validate description length
    if (input.description && input.description.length > 1000) {
      throw new Error('Description must be less than 1000 characters');
    }
  }

  /**
   * Validate title
   */
  private validateTitle(title: string): void {
    if (!title || title.trim().length === 0) {
      throw new Error('Title is required');
    }

    if (title.length > 255) {
      throw new Error('Title must be less than 255 characters');
    }
  }
}
