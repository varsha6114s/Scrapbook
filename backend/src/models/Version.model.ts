import { Pool } from 'pg';

export interface Version {
  id: string;
  project_id: string;
  version_number: number;
  project_data: any; // JSONB
  thumbnail_url: string | null;
  created_at: Date;
}

export interface VersionCreateInput {
  project_id: string;
  version_number: number;
  project_data: any;
  thumbnail_url?: string;
}

export interface VersionResponse {
  id: string;
  project_id: string;
  version_number: number;
  project_data: any;
  thumbnail_url: string | null;
  created_at: Date;
}

export class VersionModel {
  constructor(private pool: Pool) {}

  /**
   * Create a new version
   */
  async create(input: VersionCreateInput): Promise<VersionResponse> {
    const result = await this.pool.query<Version>(
      `INSERT INTO versions (project_id, version_number, project_data, thumbnail_url)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        input.project_id,
        input.version_number,
        JSON.stringify(input.project_data),
        input.thumbnail_url || null,
      ]
    );

    return result.rows[0];
  }

  /**
   * Get all versions for a project
   */
  async findByProjectId(projectId: string): Promise<VersionResponse[]> {
    const result = await this.pool.query<Version>(
      `SELECT * FROM versions
       WHERE project_id = $1
       ORDER BY version_number DESC`,
      [projectId]
    );

    return result.rows;
  }

  /**
   * Get a specific version by ID
   */
  async findById(versionId: string): Promise<VersionResponse | null> {
    const result = await this.pool.query<Version>(
      'SELECT * FROM versions WHERE id = $1',
      [versionId]
    );

    return result.rows[0] || null;
  }

  /**
   * Get a specific version by project ID and version number
   */
  async findByProjectIdAndVersionNumber(
    projectId: string,
    versionNumber: number
  ): Promise<VersionResponse | null> {
    const result = await this.pool.query<Version>(
      'SELECT * FROM versions WHERE project_id = $1 AND version_number = $2',
      [projectId, versionNumber]
    );

    return result.rows[0] || null;
  }

  /**
   * Get the latest version number for a project
   */
  async getLatestVersionNumber(projectId: string): Promise<number> {
    const result = await this.pool.query<{ max: number | null }>(
      'SELECT MAX(version_number) as max FROM versions WHERE project_id = $1',
      [projectId]
    );

    return result.rows[0].max || 0;
  }

  /**
   * Count versions for a project
   */
  async countByProjectId(projectId: string): Promise<number> {
    const result = await this.pool.query<{ count: string }>(
      'SELECT COUNT(*) as count FROM versions WHERE project_id = $1',
      [projectId]
    );

    return parseInt(result.rows[0].count, 10);
  }

  /**
   * Delete oldest versions beyond the limit
   */
  async deleteOldestVersions(
    projectId: string,
    keepCount: number
  ): Promise<void> {
    await this.pool.query(
      `DELETE FROM versions
       WHERE project_id = $1
       AND version_number NOT IN (
         SELECT version_number
         FROM versions
         WHERE project_id = $1
         ORDER BY version_number DESC
         LIMIT $2
       )`,
      [projectId, keepCount]
    );
  }

  /**
   * Delete all versions for a project
   */
  async deleteByProjectId(projectId: string): Promise<void> {
    await this.pool.query('DELETE FROM versions WHERE project_id = $1', [
      projectId,
    ]);
  }
}
