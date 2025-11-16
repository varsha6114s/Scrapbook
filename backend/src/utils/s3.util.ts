import { s3, S3_BUCKET, S3_PUBLIC_BUCKET } from '../config/aws.config.js';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

export interface UploadOptions {
  userId: string;
  file: Express.Multer.File | Buffer;
  filename?: string;
  contentType?: string;
  isPublic?: boolean;
  folder?: string;
}

export interface UploadResult {
  key: string;
  url: string;
  bucket: string;
}

export interface PresignedUrlOptions {
  key: string;
  bucket?: string;
  expiresIn?: number;
  contentType?: string;
}

/**
 * Upload a file to S3
 */
export const uploadToS3 = async (options: UploadOptions): Promise<UploadResult> => {
  const {
    userId,
    file,
    filename,
    contentType,
    isPublic = false,
    folder = 'assets',
  } = options;

  // Generate unique filename
  const fileBuffer = Buffer.isBuffer(file) ? file : file.buffer;
  const originalName = filename || (Buffer.isBuffer(file) ? 'file' : file.originalname);
  const ext = path.extname(originalName);
  const uniqueFilename = `${uuidv4()}${ext}`;
  const key = `${folder}/${userId}/${uniqueFilename}`;

  // Determine bucket
  const bucket = isPublic ? S3_PUBLIC_BUCKET : S3_BUCKET;

  // Upload parameters
  const params: AWS.S3.PutObjectRequest = {
    Bucket: bucket,
    Key: key,
    Body: fileBuffer,
    ContentType: contentType || (Buffer.isBuffer(file) ? 'application/octet-stream' : file.mimetype),
    ACL: isPublic ? 'public-read' : 'private',
  };

  try {
    await s3.putObject(params).promise();

    // Generate URL
    const url = isPublic
      ? `https://${bucket}.s3.amazonaws.com/${key}`
      : await getSignedUrl({ key, bucket });

    return {
      key,
      url,
      bucket,
    };
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error('Failed to upload file to S3');
  }
};

/**
 * Download a file from S3
 */
export const downloadFromS3 = async (key: string, bucket: string = S3_BUCKET): Promise<Buffer> => {
  const params: AWS.S3.GetObjectRequest = {
    Bucket: bucket,
    Key: key,
  };

  try {
    const result = await s3.getObject(params).promise();
    return result.Body as Buffer;
  } catch (error) {
    console.error('S3 download error:', error);
    throw new Error('Failed to download file from S3');
  }
};

/**
 * Delete a file from S3
 */
export const deleteFromS3 = async (key: string, bucket: string = S3_BUCKET): Promise<boolean> => {
  const params: AWS.S3.DeleteObjectRequest = {
    Bucket: bucket,
    Key: key,
  };

  try {
    await s3.deleteObject(params).promise();
    return true;
  } catch (error) {
    console.error('S3 delete error:', error);
    return false;
  }
};

/**
 * Delete multiple files from S3
 */
export const deleteMultipleFromS3 = async (
  keys: string[],
  bucket: string = S3_BUCKET
): Promise<number> => {
  if (keys.length === 0) return 0;

  const params: AWS.S3.DeleteObjectsRequest = {
    Bucket: bucket,
    Delete: {
      Objects: keys.map(key => ({ Key: key })),
      Quiet: true,
    },
  };

  try {
    const result = await s3.deleteObjects(params).promise();
    return result.Deleted?.length || 0;
  } catch (error) {
    console.error('S3 delete multiple error:', error);
    return 0;
  }
};

/**
 * Generate a presigned URL for uploading
 * Enforces 15-minute expiration for security (Requirement 18.3)
 */
export const getPresignedUploadUrl = async (
  options: PresignedUrlOptions
): Promise<string> => {
  const {
    key,
    bucket = S3_BUCKET,
    expiresIn = 900, // 15 minutes (default and maximum)
    contentType = 'application/octet-stream',
  } = options;

  // Enforce maximum expiration of 15 minutes for security
  const maxExpiresIn = Math.min(expiresIn, 900);

  const params: AWS.S3.PutObjectRequest = {
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
    // Add server-side encryption
    ServerSideEncryption: 'AES256',
  };

  try {
    return await s3.getSignedUrlPromise('putObject', {
      ...params,
      Expires: maxExpiresIn,
    });
  } catch (error) {
    console.error('Presigned upload URL error:', error);
    throw new Error('Failed to generate presigned upload URL');
  }
};

/**
 * Generate a presigned URL for downloading
 * Uses shorter expiration for private assets
 */
export const getSignedUrl = async (
  options: PresignedUrlOptions
): Promise<string> => {
  const {
    key,
    bucket = S3_BUCKET,
    expiresIn = 900, // 15 minutes for private assets
  } = options;

  const params: AWS.S3.GetObjectRequest = {
    Bucket: bucket,
    Key: key,
  };

  try {
    return await s3.getSignedUrlPromise('getObject', {
      ...params,
      Expires: expiresIn,
    });
  } catch (error) {
    console.error('Signed URL error:', error);
    throw new Error('Failed to generate signed URL');
  }
};

/**
 * Check if a file exists in S3
 */
export const fileExistsInS3 = async (
  key: string,
  bucket: string = S3_BUCKET
): Promise<boolean> => {
  const params: AWS.S3.HeadObjectRequest = {
    Bucket: bucket,
    Key: key,
  };

  try {
    await s3.headObject(params).promise();
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Get file metadata from S3
 */
export const getS3FileMetadata = async (
  key: string,
  bucket: string = S3_BUCKET
): Promise<AWS.S3.HeadObjectOutput | null> => {
  const params: AWS.S3.HeadObjectRequest = {
    Bucket: bucket,
    Key: key,
  };

  try {
    return await s3.headObject(params).promise();
  } catch (error) {
    console.error('S3 metadata error:', error);
    return null;
  }
};

/**
 * Copy a file within S3
 */
export const copyInS3 = async (
  sourceKey: string,
  destinationKey: string,
  sourceBucket: string = S3_BUCKET,
  destinationBucket: string = S3_BUCKET
): Promise<boolean> => {
  const params: AWS.S3.CopyObjectRequest = {
    Bucket: destinationBucket,
    CopySource: `${sourceBucket}/${sourceKey}`,
    Key: destinationKey,
  };

  try {
    await s3.copyObject(params).promise();
    return true;
  } catch (error) {
    console.error('S3 copy error:', error);
    return false;
  }
};

/**
 * Initiate multipart upload for large files
 */
export const initiateMultipartUpload = async (
  key: string,
  contentType: string,
  bucket: string = S3_BUCKET
): Promise<string> => {
  const params: AWS.S3.CreateMultipartUploadRequest = {
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  };

  try {
    const result = await s3.createMultipartUpload(params).promise();
    return result.UploadId!;
  } catch (error) {
    console.error('Multipart upload initiation error:', error);
    throw new Error('Failed to initiate multipart upload');
  }
};

/**
 * Upload a part in multipart upload
 */
export const uploadPart = async (
  key: string,
  uploadId: string,
  partNumber: number,
  body: Buffer,
  bucket: string = S3_BUCKET
): Promise<string> => {
  const params: AWS.S3.UploadPartRequest = {
    Bucket: bucket,
    Key: key,
    PartNumber: partNumber,
    UploadId: uploadId,
    Body: body,
  };

  try {
    const result = await s3.uploadPart(params).promise();
    return result.ETag!;
  } catch (error) {
    console.error('Part upload error:', error);
    throw new Error('Failed to upload part');
  }
};

/**
 * Complete multipart upload
 */
export const completeMultipartUpload = async (
  key: string,
  uploadId: string,
  parts: Array<{ ETag: string; PartNumber: number }>,
  bucket: string = S3_BUCKET
): Promise<string> => {
  const params: AWS.S3.CompleteMultipartUploadRequest = {
    Bucket: bucket,
    Key: key,
    UploadId: uploadId,
    MultipartUpload: {
      Parts: parts,
    },
  };

  try {
    const result = await s3.completeMultipartUpload(params).promise();
    return result.Location!;
  } catch (error) {
    console.error('Complete multipart upload error:', error);
    throw new Error('Failed to complete multipart upload');
  }
};

/**
 * Abort multipart upload
 */
export const abortMultipartUpload = async (
  key: string,
  uploadId: string,
  bucket: string = S3_BUCKET
): Promise<boolean> => {
  const params: AWS.S3.AbortMultipartUploadRequest = {
    Bucket: bucket,
    Key: key,
    UploadId: uploadId,
  };

  try {
    await s3.abortMultipartUpload(params).promise();
    return true;
  } catch (error) {
    console.error('Abort multipart upload error:', error);
    return false;
  }
};

/**
 * List objects in a folder
 */
export const listS3Objects = async (
  prefix: string,
  bucket: string = S3_BUCKET,
  maxKeys: number = 1000
): Promise<AWS.S3.Object[]> => {
  const params: AWS.S3.ListObjectsV2Request = {
    Bucket: bucket,
    Prefix: prefix,
    MaxKeys: maxKeys,
  };

  try {
    const result = await s3.listObjectsV2(params).promise();
    return result.Contents || [];
  } catch (error) {
    console.error('S3 list objects error:', error);
    return [];
  }
};

/**
 * Enable versioning on S3 bucket
 * Requirement 18.3: Enable S3 versioning for asset recovery
 */
export const enableBucketVersioning = async (bucket: string = S3_BUCKET): Promise<boolean> => {
  const params: AWS.S3.PutBucketVersioningRequest = {
    Bucket: bucket,
    VersioningConfiguration: {
      Status: 'Enabled',
    },
  };

  try {
    await s3.putBucketVersioning(params).promise();
    console.log(`✅ Versioning enabled for bucket: ${bucket}`);
    return true;
  } catch (error) {
    console.error('Enable versioning error:', error);
    return false;
  }
};

/**
 * Get bucket versioning status
 */
export const getBucketVersioning = async (bucket: string = S3_BUCKET): Promise<string> => {
  const params: AWS.S3.GetBucketVersioningRequest = {
    Bucket: bucket,
  };

  try {
    const result = await s3.getBucketVersioning(params).promise();
    return result.Status || 'Disabled';
  } catch (error) {
    console.error('Get versioning status error:', error);
    return 'Unknown';
  }
};

/**
 * Apply bucket policy for access control
 * Requirement 18.3: Implement bucket policies for access control
 */
export const applyBucketPolicy = async (
  bucket: string,
  isPublic: boolean = false
): Promise<boolean> => {
  let policy;

  if (isPublic) {
    // Public bucket policy - allow public read access
    policy = {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'PublicReadGetObject',
          Effect: 'Allow',
          Principal: '*',
          Action: 's3:GetObject',
          Resource: `arn:aws:s3:::${bucket}/*`,
        },
      ],
    };
  } else {
    // Private bucket policy - deny all public access
    policy = {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'DenyPublicAccess',
          Effect: 'Deny',
          Principal: '*',
          Action: 's3:*',
          Resource: [
            `arn:aws:s3:::${bucket}`,
            `arn:aws:s3:::${bucket}/*`,
          ],
          Condition: {
            StringNotEquals: {
              'aws:PrincipalAccount': process.env.AWS_ACCOUNT_ID || '',
            },
          },
        },
      ],
    };
  }

  const params: AWS.S3.PutBucketPolicyRequest = {
    Bucket: bucket,
    Policy: JSON.stringify(policy),
  };

  try {
    await s3.putBucketPolicy(params).promise();
    console.log(`✅ Bucket policy applied for: ${bucket} (${isPublic ? 'public' : 'private'})`);
    return true;
  } catch (error) {
    console.error('Apply bucket policy error:', error);
    return false;
  }
};

/**
 * Get bucket policy
 */
export const getBucketPolicy = async (bucket: string = S3_BUCKET): Promise<string | null> => {
  const params: AWS.S3.GetBucketPolicyRequest = {
    Bucket: bucket,
  };

  try {
    const result = await s3.getBucketPolicy(params).promise();
    return result.Policy || null;
  } catch (error) {
    if ((error as any).code === 'NoSuchBucketPolicy') {
      return null;
    }
    console.error('Get bucket policy error:', error);
    return null;
  }
};

/**
 * Enable bucket encryption
 * Adds server-side encryption by default
 */
export const enableBucketEncryption = async (bucket: string = S3_BUCKET): Promise<boolean> => {
  const params: AWS.S3.PutBucketEncryptionRequest = {
    Bucket: bucket,
    ServerSideEncryptionConfiguration: {
      Rules: [
        {
          ApplyServerSideEncryptionByDefault: {
            SSEAlgorithm: 'AES256',
          },
          BucketKeyEnabled: true,
        },
      ],
    },
  };

  try {
    await s3.putBucketEncryption(params).promise();
    console.log(`✅ Encryption enabled for bucket: ${bucket}`);
    return true;
  } catch (error) {
    console.error('Enable encryption error:', error);
    return false;
  }
};

/**
 * Block public access to bucket
 * Requirement 18.3: Secure S3 access
 */
export const blockPublicAccess = async (bucket: string = S3_BUCKET): Promise<boolean> => {
  const params: AWS.S3.PutPublicAccessBlockRequest = {
    Bucket: bucket,
    PublicAccessBlockConfiguration: {
      BlockPublicAcls: true,
      IgnorePublicAcls: true,
      BlockPublicPolicy: true,
      RestrictPublicBuckets: true,
    },
  };

  try {
    await s3.putPublicAccessBlock(params).promise();
    console.log(`✅ Public access blocked for bucket: ${bucket}`);
    return true;
  } catch (error) {
    console.error('Block public access error:', error);
    return false;
  }
};

/**
 * Configure bucket lifecycle rules
 * Automatically delete old versions after 30 days
 */
export const configureBucketLifecycle = async (bucket: string = S3_BUCKET): Promise<boolean> => {
  const params: AWS.S3.PutBucketLifecycleConfigurationRequest = {
    Bucket: bucket,
    LifecycleConfiguration: {
      Rules: [
        {
          ID: 'DeleteOldVersions',
          Status: 'Enabled',
          NoncurrentVersionExpiration: {
            NoncurrentDays: 30,
          },
          Filter: {
            Prefix: '',
          },
        },
        {
          ID: 'DeleteIncompleteMultipartUploads',
          Status: 'Enabled',
          AbortIncompleteMultipartUpload: {
            DaysAfterInitiation: 7,
          },
          Filter: {
            Prefix: '',
          },
        },
      ],
    },
  };

  try {
    await s3.putBucketLifecycleConfiguration(params).promise();
    console.log(`✅ Lifecycle rules configured for bucket: ${bucket}`);
    return true;
  } catch (error) {
    console.error('Configure lifecycle error:', error);
    return false;
  }
};
