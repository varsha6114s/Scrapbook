import { Pool } from 'pg';
import {
  VersionModel,
  VersionResponse,
} from '../models/Version.model.js';
import { ProjectModel } from '../models/Project.model.js';

const MAX_VERSIONS_PER_PROJECT = 10;

export class VersionService {
  private versionModel: VersionModel;
  private projectModel: ProjectModel;

  constructor(pool: Pool) {
    this.versionModel = new VersionModel(pool);
    this.projectModel = new ProjectModel(pool);
  }

  /**
   * Create a new version for a project
   */
  async createVersion(
    projectId: string,
    userId: string,
    thumbnailUrl?: string
  ): Promise<VersionResponse> {
    // Verify project ownership
    const project = await this.projectModel.findByIdAndUserId(
      projectId,
      userId
    );

    if (!project) {
      throw new Error('Project not found or access denied');
    }

    // Get the next version number
    const latestVersionNumber =
      await this.versionModel.getLatestVersionNumber(projectId);
    const newVersionNumber = latestVersionNumber + 1;

    // Create the version
    const version = await this.versionModel.create({
      project_id: projectId,
      version_number: newVersionNumber,
      project_data: project.project_data,
      thumbnail_url: thumbnailUrl || project.cover_image_url || undefined,
    });

    // Clean up old versions if we exceed the limit
    const versionCount = await this.versionModel.countByProjectId(projectId);
    if (versionCount > MAX_VERSIONS_PER_PROJECT) {
      await this.versionModel.deleteOldestVersions(
        projectId,
        MAX_VERSIONS_PER_PROJECT
      );
    }

    return version;
  }

  /**
   * Get all versions for a project
   */
  async getVersions(
    projectId: string,
    userId: string
  ): Promise<VersionResponse[]> {
    // Verify project ownership
    const isOwner = await this.projectModel.verifyOwnership(projectId, userId);

    if (!isOwner) {
      throw new Error('Project not found or access denied');
    }

    // Get versions
    const versions = await this.versionModel.findByProjectId(projectId);

    return versions;
  }

  /**
   * Restore a project to a specific version
   */
  async restoreVersion(
    projectId: string,
    versionId: string,
    userId: string
  ): Promise<VersionResponse> {
    // Verify project ownership
    const project = await this.projectModel.findByIdAndUserId(
      projectId,
      userId
    );

    if (!project) {
      throw new Error('Project not found or access denied');
    }

    // Get the version to restore
    const version = await this.versionModel.findById(versionId);

    if (!version) {
      throw new Error('Version not found');
    }

    // Verify the version belongs to this project
    if (version.project_id !== projectId) {
      throw new Error('Version does not belong to this project');
    }

    // Update the project with the version data
    await this.projectModel.update(projectId, userId, {
      project_data: version.project_data,
    });

    // Create a new version from the restored state
    const newVersion = await this.createVersion(
      projectId,
      userId,
      version.thumbnail_url || undefined
    );

    return newVersion;
  }

  /**
   * Get a specific version
   */
  async getVersion(
    projectId: string,
    versionId: string,
    userId: string
  ): Promise<VersionResponse> {
    // Verify project ownership
    const isOwner = await this.projectModel.verifyOwnership(projectId, userId);

    if (!isOwner) {
      throw new Error('Project not found or access denied');
    }

    // Get the version
    const version = await this.versionModel.findById(versionId);

    if (!version) {
      throw new Error('Version not found');
    }

    // Verify the version belongs to this project
    if (version.project_id !== projectId) {
      throw new Error('Version does not belong to this project');
    }

    return version;
  }
}
