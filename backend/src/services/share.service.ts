import { Pool } from 'pg';
import crypto from 'crypto';

export interface ShareResponse {
  id: string;
  project_id: string;
  token: string;
  view_count: number;
  created_at: Date;
  revoked_at: Date | null;
}

export interface SharedProjectData {
  project: {
    id: string;
    title: string;
    description: string | null;
    tags: string[];
    cover_image_url: string | null;
    project_data: any;
    created_at: Date;
  };
  share: {
    token: string;
    view_count: number;
    created_at: Date;
  };
}

export class ShareService {
  constructor(private pool: Pool) {}

  /**
   * Generate a unique 12-character token
   */
  private generateToken(): string {
    // Generate random bytes and convert to base62 (alphanumeric)
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    const bytes = crypto.randomBytes(16);
    
    for (let i = 0; i < 12; i++) {
      token += chars[bytes[i] % chars.length];
    }
    
    return token;
  }

  /**
   * Create a shareable link for a project
   */
  async createShare(projectId: string, userId: string): Promise<ShareResponse> {
    // Verify project ownership
    const ownershipCheck = await this.pool.query(
      'SELECT id FROM projects WHERE id = $1 AND user_id = $2',
      [projectId, userId]
    );

    if (ownershipCheck.rows.length === 0) {
      throw new Error('Project not found or access denied');
    }

    // Check if an active share already exists
    const existingShare = await this.pool.query(
      'SELECT * FROM shares WHERE project_id = $1 AND revoked_at IS NULL',
      [projectId]
    );

    if (existingShare.rows.length > 0) {
      // Return existing share
      return {
        id: existingShare.rows[0].id,
        project_id: existingShare.rows[0].project_id,
        token: existingShare.rows[0].token,
        view_count: existingShare.rows[0].view_count,
        created_at: existingShare.rows[0].created_at,
        revoked_at: existingShare.rows[0].revoked_at,
      };
    }

    // Generate unique token
    let token = this.generateToken();
    let attempts = 0;
    const maxAttempts = 10;

    // Ensure token is unique
    while (attempts < maxAttempts) {
      const tokenCheck = await this.pool.query(
        'SELECT id FROM shares WHERE token = $1',
        [token]
      );

      if (tokenCheck.rows.length === 0) {
        break;
      }

      token = this.generateToken();
      attempts++;
    }

    if (attempts >= maxAttempts) {
      throw new Error('Failed to generate unique token');
    }

    // Create share
    const result = await this.pool.query(
      `INSERT INTO shares (project_id, token, view_count, created_at)
       VALUES ($1, $2, 0, NOW())
       RETURNING *`,
      [projectId, token]
    );

    return {
      id: result.rows[0].id,
      project_id: result.rows[0].project_id,
      token: result.rows[0].token,
      view_count: result.rows[0].view_count,
      created_at: result.rows[0].created_at,
      revoked_at: result.rows[0].revoked_at,
    };
  }

  /**
   * Get share information by token
   */
  async getShareByToken(token: string): Promise<ShareResponse | null> {
    const result = await this.pool.query(
      'SELECT * FROM shares WHERE token = $1',
      [token]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return {
      id: result.rows[0].id,
      project_id: result.rows[0].project_id,
      token: result.rows[0].token,
      view_count: result.rows[0].view_count,
      created_at: result.rows[0].created_at,
      revoked_at: result.rows[0].revoked_at,
    };
  }

  /**
   * Get share information by project ID
   */
  async getShareByProjectId(projectId: string, userId: string): Promise<ShareResponse | null> {
    // Verify project ownership
    const ownershipCheck = await this.pool.query(
      'SELECT id FROM projects WHERE id = $1 AND user_id = $2',
      [projectId, userId]
    );

    if (ownershipCheck.rows.length === 0) {
      throw new Error('Project not found or access denied');
    }

    const result = await this.pool.query(
      'SELECT * FROM shares WHERE project_id = $1 AND revoked_at IS NULL',
      [projectId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return {
      id: result.rows[0].id,
      project_id: result.rows[0].project_id,
      token: result.rows[0].token,
      view_count: result.rows[0].view_count,
      created_at: result.rows[0].created_at,
      revoked_at: result.rows[0].revoked_at,
    };
  }

  /**
   * Get shared project data (public endpoint)
   */
  async getSharedProject(token: string): Promise<SharedProjectData | null> {
    const result = await this.pool.query(
      `SELECT 
        s.token, s.view_count, s.created_at as share_created_at, s.revoked_at,
        p.id, p.title, p.description, p.tags, p.cover_image_url, 
        p.project_data, p.created_at as project_created_at
       FROM shares s
       JOIN projects p ON s.project_id = p.id
       WHERE s.token = $1`,
      [token]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];

    // Check if share is revoked
    if (row.revoked_at) {
      throw new Error('This share link has been revoked');
    }

    return {
      project: {
        id: row.id,
        title: row.title,
        description: row.description,
        tags: row.tags,
        cover_image_url: row.cover_image_url,
        project_data: row.project_data,
        created_at: row.project_created_at,
      },
      share: {
        token: row.token,
        view_count: row.view_count,
        created_at: row.share_created_at,
      },
    };
  }

  /**
   * Increment view count for a shared project
   */
  async incrementViewCount(token: string): Promise<void> {
    await this.pool.query(
      'UPDATE shares SET view_count = view_count + 1 WHERE token = $1 AND revoked_at IS NULL',
      [token]
    );
  }

  /**
   * Revoke a share link
   */
  async revokeShare(token: string, userId: string): Promise<void> {
    // Get share and verify ownership
    const result = await this.pool.query(
      `SELECT s.id, s.project_id, p.user_id
       FROM shares s
       JOIN projects p ON s.project_id = p.id
       WHERE s.token = $1`,
      [token]
    );

    if (result.rows.length === 0) {
      throw new Error('Share not found');
    }

    if (result.rows[0].user_id !== userId) {
      throw new Error('Access denied');
    }

    // Revoke share
    await this.pool.query(
      'UPDATE shares SET revoked_at = NOW() WHERE token = $1',
      [token]
    );
  }

  /**
   * Delete a share (hard delete)
   */
  async deleteShare(token: string, userId: string): Promise<void> {
    // Get share and verify ownership
    const result = await this.pool.query(
      `SELECT s.id, s.project_id, p.user_id
       FROM shares s
       JOIN projects p ON s.project_id = p.id
       WHERE s.token = $1`,
      [token]
    );

    if (result.rows.length === 0) {
      throw new Error('Share not found');
    }

    if (result.rows[0].user_id !== userId) {
      throw new Error('Access denied');
    }

    // Delete share
    await this.pool.query('DELETE FROM shares WHERE token = $1', [token]);
  }
}
