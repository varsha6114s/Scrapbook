import pool from '../config/database.config.js';

export interface Asset {
  id: string;
  user_id: string;
  project_id?: string;
  filename: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  width?: number;
  height?: number;
  s3_key: string;
  s3_url: string;
  thumbnail_url?: string;
  created_at: Date;
}

export interface CreateAssetData {
  user_id: string;
  project_id?: string;
  filename: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  width?: number;
  height?: number;
  s3_key: string;
  s3_url: string;
  thumbnail_url?: string;
}

export interface AssetFilters {
  user_id: string;
  project_id?: string;
  mime_type?: string;
  sort_by?: 'created_at' | 'filename' | 'size_bytes';
  sort_order?: 'ASC' | 'DESC';
  limit?: number;
  offset?: number;
}

class AssetModel {
  /**
   * Create a new asset record
   */
  async create(data: CreateAssetData): Promise<Asset> {
    const query = `
      INSERT INTO assets (
        user_id, project_id, filename, original_filename, mime_type,
        size_bytes, width, height, s3_key, s3_url, thumbnail_url
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;

    const values = [
      data.user_id,
      data.project_id || null,
      data.filename,
      data.original_filename,
      data.mime_type,
      data.size_bytes,
      data.width || null,
      data.height || null,
      data.s3_key,
      data.s3_url,
      data.thumbnail_url || null,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Find asset by ID
   */
  async findById(id: string): Promise<Asset | null> {
    const query = 'SELECT * FROM assets WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Find assets with filters
   */
  async findWithFilters(filters: AssetFilters): Promise<Asset[]> {
    const conditions: string[] = ['user_id = $1'];
    const values: any[] = [filters.user_id];
    let paramCount = 1;

    if (filters.project_id) {
      paramCount++;
      conditions.push(`project_id = $${paramCount}`);
      values.push(filters.project_id);
    }

    if (filters.mime_type) {
      paramCount++;
      conditions.push(`mime_type LIKE $${paramCount}`);
      values.push(`${filters.mime_type}%`);
    }

    const sortBy = filters.sort_by || 'created_at';
    const sortOrder = filters.sort_order || 'DESC';
    const limit = filters.limit || 100;
    const offset = filters.offset || 0;

    const query = `
      SELECT * FROM assets
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    values.push(limit, offset);

    const result = await pool.query(query, values);
    return result.rows;
  }

  /**
   * Count assets with filters
   */
  async countWithFilters(filters: AssetFilters): Promise<number> {
    const conditions: string[] = ['user_id = $1'];
    const values: any[] = [filters.user_id];
    let paramCount = 1;

    if (filters.project_id) {
      paramCount++;
      conditions.push(`project_id = $${paramCount}`);
      values.push(filters.project_id);
    }

    if (filters.mime_type) {
      paramCount++;
      conditions.push(`mime_type LIKE $${paramCount}`);
      values.push(`${filters.mime_type}%`);
    }

    const query = `
      SELECT COUNT(*) as count FROM assets
      WHERE ${conditions.join(' AND ')}
    `;

    const result = await pool.query(query, values);
    return parseInt(result.rows[0].count);
  }

  /**
   * Delete asset by ID
   */
  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM assets WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rowCount ? result.rowCount > 0 : false;
  }

  /**
   * Update asset project association
   */
  async updateProjectId(id: string, project_id: string | null): Promise<Asset | null> {
    const query = `
      UPDATE assets
      SET project_id = $1
      WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [project_id, id]);
    return result.rows[0] || null;
  }

  /**
   * Find assets by project ID
   */
  async findByProjectId(project_id: string): Promise<Asset[]> {
    const query = 'SELECT * FROM assets WHERE project_id = $1 ORDER BY created_at DESC';
    const result = await pool.query(query, [project_id]);
    return result.rows;
  }

  /**
   * Find assets by S3 key
   */
  async findByS3Key(s3_key: string): Promise<Asset | null> {
    const query = 'SELECT * FROM assets WHERE s3_key = $1';
    const result = await pool.query(query, [s3_key]);
    return result.rows[0] || null;
  }
}

export default new AssetModel();

