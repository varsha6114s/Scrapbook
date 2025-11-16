import multer from 'multer';
import path from 'path';
import { Request } from 'express';

// File type validation
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const ALLOWED_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES];

// File size limits (in bytes)
const MAX_IMAGE_SIZE = 25 * 1024 * 1024; // 25MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

// Magic number signatures for file type validation
const FILE_SIGNATURES: { [key: string]: number[][] } = {
  'image/jpeg': [[0xff, 0xd8, 0xff]],
  'image/png': [[0x89, 0x50, 0x4e, 0x47]],
  'image/gif': [[0x47, 0x49, 0x46, 0x38]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], // RIFF header
  'video/mp4': [[0x00, 0x00, 0x00], [0x66, 0x74, 0x79, 0x70]], // ftyp box
  'video/webm': [[0x1a, 0x45, 0xdf, 0xa3]], // EBML header
  'video/quicktime': [[0x00, 0x00, 0x00]], // Similar to MP4
};

/**
 * Validate file type using magic numbers
 */
export const validateFileType = (buffer: Buffer, mimeType: string): boolean => {
  const signatures = FILE_SIGNATURES[mimeType];
  if (!signatures) return false;

  // Check if buffer starts with any of the valid signatures
  return signatures.some(signature => {
    if (buffer.length < signature.length) return false;
    return signature.every((byte, index) => buffer[index] === byte);
  });
};

/**
 * Validate file size based on type
 */
export const validateFileSize = (size: number, mimeType: string): boolean => {
  if (ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    return size <= MAX_IMAGE_SIZE;
  }
  if (ALLOWED_VIDEO_TYPES.includes(mimeType)) {
    return size <= MAX_VIDEO_SIZE;
  }
  return false;
};

/**
 * Sanitize filename to prevent path traversal
 */
export const sanitizeFilename = (filename: string): string => {
  // Remove any path components
  const basename = path.basename(filename);
  // Remove special characters except dots, dashes, and underscores
  return basename.replace(/[^a-zA-Z0-9._-]/g, '_');
};

/**
 * File filter for multer
 */
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  // Check if file type is allowed
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    cb(new Error(`File type ${file.mimetype} is not allowed`));
    return;
  }

  // Sanitize filename
  file.originalname = sanitizeFilename(file.originalname);

  cb(null, true);
};

/**
 * Multer configuration for memory storage
 */
const storage = multer.memoryStorage();

/**
 * Multer upload middleware
 */
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_VIDEO_SIZE, // Use max size, will validate per type later
    files: 10, // Max 10 files per request
  },
});

/**
 * Validate uploaded file after multer processing
 */
export const validateUploadedFile = (file: Express.Multer.File): void => {
  // Validate file size based on type
  if (!validateFileSize(file.size, file.mimetype)) {
    const maxSize = ALLOWED_IMAGE_TYPES.includes(file.mimetype)
      ? '25MB'
      : '100MB';
    throw new Error(`File size exceeds maximum allowed size of ${maxSize}`);
  }

  // Validate file type using magic numbers
  if (!validateFileType(file.buffer, file.mimetype)) {
    throw new Error('File content does not match declared file type');
  }

  // Additional security checks
  if (file.buffer.length === 0) {
    throw new Error('File is empty');
  }

  // Check for suspicious patterns (basic malware detection)
  const suspiciousPatterns = [
    Buffer.from('<?php', 'utf-8'),
    Buffer.from('<script', 'utf-8'),
    Buffer.from('eval(', 'utf-8'),
  ];

  for (const pattern of suspiciousPatterns) {
    if (file.buffer.includes(pattern)) {
      throw new Error('File contains suspicious content');
    }
  }
};

/**
 * Get file extension from mime type
 */
export const getExtensionFromMimeType = (mimeType: string): string => {
  const extensions: { [key: string]: string } = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'video/mp4': '.mp4',
    'video/webm': '.webm',
    'video/quicktime': '.mov',
  };
  return extensions[mimeType] || '';
};

/**
 * Check if file is an image
 */
export const isImage = (mimeType: string): boolean => {
  return ALLOWED_IMAGE_TYPES.includes(mimeType);
};

/**
 * Check if file is a video
 */
export const isVideo = (mimeType: string): boolean => {
  return ALLOWED_VIDEO_TYPES.includes(mimeType);
};

