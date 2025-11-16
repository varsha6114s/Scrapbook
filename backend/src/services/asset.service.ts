import AssetModel, { Asset, CreateAssetData, AssetFilters } from '../models/Asset.model.js';
import { uploadToS3, deleteFromS3, getSignedUrl } from '../utils/s3.util.js';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { isImage, getExtensionFromMimeType } from '../middleware/upload.middleware.js';

export interface UploadAssetOptions {
  userId: string;
  file: Express.Multer.File;
  projectId?: string;
}

export interface UploadAssetResult {
  asset: Asset;
  thumbnailGenerated: boolean;
}

class AssetService {
  /**
   * Upload asset to S3 and create database record
   */
  async uploadAsset(options: UploadAssetOptions): Promise<UploadAssetResult> {
    const { userId, file, projectId } = options;

    // Generate unique filename
    const ext = getExtensionFromMimeType(file.mimetype) || path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;

    // Get image dimensions if it's an image
    let width: number | undefined;
    let height: number | undefined;
    let thumbnailUrl: string | undefined;
    let thumbnailGenerated = false;

    if (isImage(file.mimetype)) {
      try {
        const metadata = await sharp(file.buffer).metadata();
        width = metadata.width;
        height = metadata.height;

        // Generate thumbnail
        const thumbnailBuffer = await this.generateThumbnail(file.buffer);

        const thumbnailUpload = await uploadToS3({
          userId,
          file: thumbnailBuffer,
          filename: `thumb_${filename}`,
          contentType: 'image/jpeg',
          isPublic: false,
          folder: 'thumbnails',
        });

        thumbnailUrl = thumbnailUpload.url;
        thumbnailGenerated = true;
      } catch (error) {
        console.error('Error processing image:', error);
        // Continue without thumbnail if processing fails
      }
    }

    // Upload original file to S3
    const uploadResult = await uploadToS3({
      userId,
      file: file.buffer,
      filename,
      contentType: file.mimetype,
      isPublic: false,
      folder: 'assets',
    });

    // Create database record
    const assetData: CreateAssetData = {
      user_id: userId,
      project_id: projectId,
      filename,
      original_filename: file.originalname,
      mime_type: file.mimetype,
      size_bytes: file.size,
      width,
      height,
      s3_key: uploadResult.key,
      s3_url: uploadResult.url,
      thumbnail_url: thumbnailUrl,
    };

    const asset = await AssetModel.create(assetData);

    return {
      asset,
      thumbnailGenerated,
    };
  }

  /**
   * Generate thumbnail for image
   */
  async generateThumbnail(buffer: Buffer, size: number = 200): Promise<Buffer> {
    return await sharp(buffer)
      .resize(size, size, {
        fit: 'cover',
        position: 'center',
      })
      .jpeg({
        quality: 80,
        progressive: true,
      })
      .toBuffer();
  }

  /**
   * Get asset by ID
   */
  async getAssetById(id: string, userId: string): Promise<Asset | null> {
    const asset = await AssetModel.findById(id);

    // Verify ownership
    if (asset && asset.user_id !== userId) {
      return null;
    }

    // Refresh signed URL if needed
    if (asset && !asset.s3_url.includes('X-Amz-Signature')) {
      asset.s3_url = await getSignedUrl({
        key: asset.s3_key,
        expiresIn: 3600,
      });
    }

    return asset;
  }

  /**
   * List assets with filters
   */
  async listAssets(filters: AssetFilters): Promise<{
    assets: Asset[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const assets = await AssetModel.findWithFilters(filters);
    const total = await AssetModel.countWithFilters(filters);

    const pageSize = filters.limit || 100;
    const page = Math.floor((filters.offset || 0) / pageSize) + 1;
    const totalPages = Math.ceil(total / pageSize);

    // Refresh signed URLs for all assets
    const assetsWithUrls = await Promise.all(
      assets.map(async (asset) => {
        if (!asset.s3_url.includes('X-Amz-Signature')) {
          asset.s3_url = await getSignedUrl({
            key: asset.s3_key,
            expiresIn: 3600,
          });
        }
        if (asset.thumbnail_url && !asset.thumbnail_url.includes('X-Amz-Signature')) {
          asset.thumbnail_url = await getSignedUrl({
            key: asset.thumbnail_url.replace(/^https?:\/\/[^\/]+\//, ''),
            expiresIn: 3600,
          });
        }
        return asset;
      })
    );

    return {
      assets: assetsWithUrls,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  /**
   * Delete asset
   */
  async deleteAsset(id: string, userId: string): Promise<boolean> {
    const asset = await AssetModel.findById(id);

    if (!asset) {
      throw new Error('Asset not found');
    }

    // Verify ownership
    if (asset.user_id !== userId) {
      throw new Error('Unauthorized to delete this asset');
    }

    // Delete from S3
    const s3Deleted = await deleteFromS3(asset.s3_key);

    // Delete thumbnail if exists
    if (asset.thumbnail_url) {
      const thumbnailKey = asset.thumbnail_url.replace(/^https?:\/\/[^\/]+\//, '');
      await deleteFromS3(thumbnailKey);
    }

    // Delete from database
    const dbDeleted = await AssetModel.delete(id);

    return s3Deleted && dbDeleted;
  }

  /**
   * Associate asset with project
   */
  async associateWithProject(
    assetId: string,
    projectId: string,
    userId: string
  ): Promise<Asset | null> {
    const asset = await AssetModel.findById(assetId);

    if (!asset) {
      throw new Error('Asset not found');
    }

    // Verify ownership
    if (asset.user_id !== userId) {
      throw new Error('Unauthorized to modify this asset');
    }

    return await AssetModel.updateProjectId(assetId, projectId);
  }

  /**
   * Get assets by project
   */
  async getAssetsByProject(projectId: string, userId: string): Promise<Asset[]> {
    const assets = await AssetModel.findByProjectId(projectId);

    // Filter by user ownership
    const userAssets = assets.filter((asset) => asset.user_id === userId);

    // Refresh signed URLs
    return await Promise.all(
      userAssets.map(async (asset) => {
        if (!asset.s3_url.includes('X-Amz-Signature')) {
          asset.s3_url = await getSignedUrl({
            key: asset.s3_key,
            expiresIn: 3600,
          });
        }
        return asset;
      })
    );
  }

  /**
   * Batch upload assets
   */
  async uploadMultipleAssets(
    files: Express.Multer.File[],
    userId: string,
    projectId?: string
  ): Promise<UploadAssetResult[]> {
    const results: UploadAssetResult[] = [];

    for (const file of files) {
      try {
        const result = await this.uploadAsset({ userId, file, projectId });
        results.push(result);
      } catch (error) {
        console.error(`Failed to upload ${file.originalname}:`, error);
        // Continue with other files
      }
    }

    return results;
  }

  /**
   * Generate presigned URL for direct S3 upload
   */
  async generatePresignedUploadUrl(
    userId: string,
    filename: string,
    contentType: string,
    projectId?: string
  ): Promise<{
    uploadUrl: string;
    key: string;
    expiresIn: number;
  }> {
    // Validate content type
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ];

    if (!allowedTypes.includes(contentType)) {
      throw new Error(`Content type ${contentType} is not allowed`);
    }

    // Generate unique filename
    const ext = getExtensionFromMimeType(contentType) || path.extname(filename);
    const uniqueFilename = `${uuidv4()}${ext}`;
    const key = `assets/${userId}/${uniqueFilename}`;

    // Generate presigned URL with 15 minute expiration (as per requirements)
    const { getPresignedUploadUrl } = await import('../utils/s3.util.js');
    const uploadUrl = await getPresignedUploadUrl({
      key,
      contentType,
      expiresIn: 900, // 15 minutes
    });

    // Create a placeholder database record that will be updated after upload
    const assetData: CreateAssetData = {
      user_id: userId,
      project_id: projectId,
      filename: uniqueFilename,
      original_filename: filename,
      mime_type: contentType,
      size_bytes: 0, // Will be updated after upload
      s3_key: key,
      s3_url: '', // Will be updated after upload
    };

    await AssetModel.create(assetData);

    return {
      uploadUrl,
      key,
      expiresIn: 900,
    };
  }

  /**
   * Confirm presigned upload and update asset record
   */
  async confirmPresignedUpload(
    userId: string,
    key: string,
    size: number,
    width?: number,
    height?: number
  ): Promise<Asset | null> {
    const asset = await AssetModel.findByS3Key(key);

    if (!asset) {
      throw new Error('Asset record not found');
    }

    if (asset.user_id !== userId) {
      throw new Error('Unauthorized to update this asset');
    }

    // Update asset with actual file information
    const { getSignedUrl } = await import('../utils/s3.util.js');
    const s3Url = await getSignedUrl({
      key,
      expiresIn: 3600,
    });

    // Update the asset record
    const query = `
      UPDATE assets
      SET size_bytes = $1, width = $2, height = $3, s3_url = $4
      WHERE s3_key = $5 AND user_id = $6
      RETURNING *
    `;

    const pool = (await import('../config/database.config.js')).default;
    const result = await pool.query(query, [size, width || null, height || null, s3Url, key, userId]);

    return result.rows[0] || null;
  }
}

export default new AssetService();

