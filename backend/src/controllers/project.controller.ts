import { Request, Response } from 'express';
import { ProjectService } from '../services/project.service.js';
import { VersionService } from '../services/version.service.js';
import { Pool } from 'pg';

export class ProjectController {
  private projectService: ProjectService;
  private versionService: VersionService;

  constructor(pool: Pool) {
    this.projectService = new ProjectService(pool);
    this.versionService = new VersionService(pool);
  }

  /**
   * List all projects for the authenticated user
   * GET /api/projects
   */
  listProjects = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      // Parse pagination parameters
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      // Validate pagination parameters
      if (limit < 1 || limit > 100) {
        res
          .status(400)
          .json({ error: 'Limit must be between 1 and 100' });
        return;
      }

      if (offset < 0) {
        res.status(400).json({ error: 'Offset must be non-negative' });
        return;
      }

      // Get projects
      const result = await this.projectService.listProjects(req.user.userId, {
        limit,
        offset,
      });

      res.status(200).json(result);
    } catch (error) {
      console.error('List projects error:', error);
      res.status(500).json({ error: 'Failed to list projects' });
    }
  };

  /**
   * Get a single project by ID
   * GET /api/projects/:id
   */
  getProject = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { id } = req.params;

      // Validate ID format (UUID)
      if (!this.isValidUUID(id)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Get project
      const project = await this.projectService.getProject(
        id,
        req.user.userId
      );

      res.status(200).json({ project });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }
      }

      console.error('Get project error:', error);
      res.status(500).json({ error: 'Failed to get project' });
    }
  };

  /**
   * Create a new project
   * POST /api/projects
   */
  createProject = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { title, description, tags, cover_image_url, project_data, metadata } =
        req.body;

      // Validate required fields
      if (!title) {
        res.status(400).json({ error: 'Title is required' });
        return;
      }

      if (!project_data) {
        res.status(400).json({ error: 'Project data is required' });
        return;
      }

      // Create project
      const project = await this.projectService.createProject(
        req.user.userId,
        {
          title,
          description,
          tags,
          cover_image_url,
          project_data,
          metadata,
        }
      );

      res.status(201).json({
        message: 'Project created successfully',
        project,
      });
    } catch (error) {
      if (error instanceof Error) {
        // Handle validation errors
        if (
          error.message.includes('required') ||
          error.message.includes('must be') ||
          error.message.includes('Maximum')
        ) {
          res.status(400).json({ error: error.message });
          return;
        }
      }

      console.error('Create project error:', error);
      res.status(500).json({ error: 'Failed to create project' });
    }
  };

  /**
   * Update a project
   * PUT /api/projects/:id
   */
  updateProject = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { id } = req.params;
      const { title, description, tags, cover_image_url, project_data, metadata, createVersion } =
        req.body;

      // Validate ID format
      if (!this.isValidUUID(id)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Update project
      const project = await this.projectService.updateProject(
        id,
        req.user.userId,
        {
          title,
          description,
          tags,
          cover_image_url,
          project_data,
          metadata,
          createVersion,
        }
      );

      res.status(200).json({
        message: 'Project updated successfully',
        project,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }

        if (
          error.message.includes('required') ||
          error.message.includes('must be')
        ) {
          res.status(400).json({ error: error.message });
          return;
        }
      }

      console.error('Update project error:', error);
      res.status(500).json({ error: 'Failed to update project' });
    }
  };

  /**
   * Delete a project
   * DELETE /api/projects/:id
   */
  deleteProject = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { id } = req.params;

      // Validate ID format
      if (!this.isValidUUID(id)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Delete project
      await this.projectService.deleteProject(id, req.user.userId);

      res.status(200).json({
        message: 'Project deleted successfully',
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }
      }

      console.error('Delete project error:', error);
      res.status(500).json({ error: 'Failed to delete project' });
    }
  };

  /**
   * Duplicate a project
   * POST /api/projects/:id/duplicate
   */
  duplicateProject = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { id } = req.params;
      const { title } = req.body;

      // Validate ID format
      if (!this.isValidUUID(id)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Duplicate project
      const project = await this.projectService.duplicateProject(
        id,
        req.user.userId,
        title
      );

      res.status(201).json({
        message: 'Project duplicated successfully',
        project,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }

        if (error.message.includes('must be')) {
          res.status(400).json({ error: error.message });
          return;
        }
      }

      console.error('Duplicate project error:', error);
      res.status(500).json({ error: 'Failed to duplicate project' });
    }
  };

  /**
   * Get version history for a project
   * GET /api/projects/:id/versions
   */
  getVersions = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { id } = req.params;

      // Validate ID format
      if (!this.isValidUUID(id)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      // Get versions
      const versions = await this.versionService.getVersions(
        id,
        req.user.userId
      );

      res.status(200).json({
        versions,
        total: versions.length,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }
      }

      console.error('Get versions error:', error);
      res.status(500).json({ error: 'Failed to get versions' });
    }
  };

  /**
   * Restore a project to a specific version
   * POST /api/projects/:id/versions/:versionId/restore
   */
  restoreVersion = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { id, versionId } = req.params;

      // Validate ID formats
      if (!this.isValidUUID(id)) {
        res.status(400).json({ error: 'Invalid project ID format' });
        return;
      }

      if (!this.isValidUUID(versionId)) {
        res.status(400).json({ error: 'Invalid version ID format' });
        return;
      }

      // Restore version
      const newVersion = await this.versionService.restoreVersion(
        id,
        versionId,
        req.user.userId
      );

      res.status(200).json({
        message: 'Version restored successfully',
        version: newVersion,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          res.status(404).json({ error: error.message });
          return;
        }

        if (error.message.includes('does not belong')) {
          res.status(400).json({ error: error.message });
          return;
        }
      }

      console.error('Restore version error:', error);
      res.status(500).json({ error: 'Failed to restore version' });
    }
  };

  /**
   * Validate UUID format
   */
  private isValidUUID(uuid: string): boolean {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  }
}
