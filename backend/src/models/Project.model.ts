import { Pool } from 'pg';

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  tags: string[];
  cover_image_url: string | null;
  project_data: any; // JSONB
  metadata: any; // JSONB
  created_at: Date;
  updated_at: Date;
  synced_at: Date | null;
}

export interface ProjectCreateInput {
  user_id: string;
  title: string;
  description?: string;
  tags?: string[];
  cover_image_url?: string;
  project_data: any;
  metadata?: any;
}

export interface ProjectUpdateInput {
  title?: string;
  description?: string;
  tags?: string[];
  cover_image_url?: string;
  project_data?: any;
  metadata?: any;
}

export interface ProjectResponse {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  tags: string[];
  cover_image_url: string | null;
  project_data: any;
  metadata: any;
  created_at: Date;
  updated_at: Date;
  synced_at: Date | null;
}

export interface ProjectListItem {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  tags: string[];
  cover_image_url: string | null;
  metadata: any;
  created_at: Date;
  updated_at: Date;
  synced_at: Date | null;
}

export class ProjectModel {
  constructor(private pool: Pool) {}

  /**
   * Create a new project
   */
  async create(input: ProjectCreateInput): Promise<ProjectResponse> {
    const result = await this.pool.query<Project>(
      `INSERT INTO projects (user_id, title, description, tags, cover_image_url, project_data, metadata, synced_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       RETURNING *`,
      [
        input.user_id,
        input.title,
        input.description || null,
        input.tags || [],
        input.cover_image_url || null,
        JSON.stringify(input.project_data),
        JSON.stringify(input.metadata || {}),
      ]
    );

    return result.rows[0];
  }

  /**
   * Find project by ID
   */
  async findById(id: string): Promise<ProjectResponse | null> {
    const result = await this.pool.query<Project>(
      'SELECT * FROM projects WHERE id = $1',
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Find project by ID and user ID (for ownership verification)
   */
  async findByIdAndUserId(
    id: string,
    userId: string
  ): Promise<ProjectResponse | null> {
    const result = await this.pool.query<Project>(
      'SELECT * FROM projects WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    return result.rows[0] || null;
  }

  /**
   * List all projects for a user with pagination
   */
  async findByUserId(
    userId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ projects: ProjectListItem[]; total: number }> {
    // Get total count
    const countResult = await this.pool.query<{ count: string }>(
      'SELECT COUNT(*) as count FROM projects WHERE user_id = $1',
      [userId]
    );
    const total = parseInt(countResult.rows[0].count, 10);

    // Get projects (without full project_data for performance)
    const result = await this.pool.query<ProjectListItem>(
      `SELECT id, user_id, title, description, tags, cover_image_url, metadata, created_at, updated_at, synced_at
       FROM projects
       WHERE user_id = $1
       ORDER BY updated_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    return {
      projects: result.rows,
      total,
    };
  }

  /**
   * Update a project
   */
  async update(
    id: string,
    userId: string,
    updates: ProjectUpdateInput
  ): Promise<ProjectResponse | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updates.title !== undefined) {
      fields.push(`title = $${paramCount++}`);
      values.push(updates.title);
    }

    if (updates.description !== undefined) {
      fields.push(`description = $${paramCount++}`);
      values.push(updates.description);
    }

    if (updates.tags !== undefined) {
      fields.push(`tags = $${paramCount++}`);
      values.push(updates.tags);
    }

    if (updates.cover_image_url !== undefined) {
      fields.push(`cover_image_url = $${paramCount++}`);
      values.push(updates.cover_image_url);
    }

    if (updates.project_data !== undefined) {
      fields.push(`project_data = $${paramCount++}`);
      values.push(JSON.stringify(updates.project_data));
    }

    if (updates.metadata !== undefined) {
      fields.push(`metadata = $${paramCount++}`);
      values.push(JSON.stringify(updates.metadata));
    }

    if (fields.length === 0) {
      return this.findByIdAndUserId(id, userId);
    }

    fields.push(`updated_at = NOW()`);
    fields.push(`synced_at = NOW()`);
    values.push(id, userId);

    const result = await this.pool.query<Project>(
      `UPDATE projects
       SET ${fields.join(', ')}
       WHERE id = $${paramCount++} AND user_id = $${paramCount++}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  /**
   * Delete a project
   */
  async delete(id: string, userId: string): Promise<boolean> {
    const result = await this.pool.query(
      'DELETE FROM projects WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    return (result.rowCount ?? 0) > 0;
  }

  /**
   * Duplicate a project
   */
  async duplicate(
    id: string,
    userId: string,
    newTitle?: string
  ): Promise<ProjectResponse | null> {
    // Get original project
    const original = await this.findByIdAndUserId(id, userId);
    if (!original) {
      return null;
    }

    // Create duplicate with new title
    const duplicateTitle = newTitle || `${original.title} (Copy)`;

    const result = await this.pool.query<Project>(
      `INSERT INTO projects (user_id, title, description, tags, cover_image_url, project_data, metadata, synced_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       RETURNING *`,
      [
        userId,
        duplicateTitle,
        original.description,
        original.tags,
        original.cover_image_url,
        JSON.stringify(original.project_data),
        JSON.stringify(original.metadata),
      ]
    );

    return result.rows[0];
  }

  /**
   * Check if user owns a project
   */
  async verifyOwnership(id: string, userId: string): Promise<boolean> {
    const result = await this.pool.query(
      'SELECT 1 FROM projects WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    return result.rows.length > 0;
  }

  /**
   * Update sync timestamp
   */
  async updateSyncTimestamp(id: string, userId: string): Promise<void> {
    await this.pool.query(
      'UPDATE projects SET synced_at = NOW() WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
  }
}
