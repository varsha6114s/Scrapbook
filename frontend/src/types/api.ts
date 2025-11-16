// API request and response types

import type { Project, Page, Element } from './project';

// Common API response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: string;
  message: string;
  statusCode: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Project API types
export interface CreateProjectRequest {
  title: string;
  description?: string;
  tags?: string[];
  width?: number;
  height?: number;
}

export interface UpdateProjectRequest {
  title?: string;
  description?: string;
  tags?: string[];
  pages?: Page[];
  coverImageUrl?: string;
}

export interface ProjectListResponse {
  projects: Project[];
  total: number;
}

export interface ProjectResponse {
  project: Project;
}

export interface DuplicateProjectResponse {
  project: Project;
}

// Version API types
export interface Version {
  id: string;
  projectId: string;
  versionNumber: number;
  projectData: Project;
  thumbnailUrl?: string;
  createdAt: Date;
}

export interface VersionListResponse {
  versions: Version[];
}

export interface RestoreVersionResponse {
  project: Project;
}

// Asset API types
export interface Asset {
  id: string;
  userId: string;
  projectId?: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  s3Key: string;
  s3Url: string;
  thumbnailUrl?: string;
  createdAt: Date;
}

export interface UploadAssetRequest {
  file: File;
  projectId?: string;
}

export interface UploadAssetResponse {
  asset: Asset;
}

export interface AssetListResponse {
  assets: Asset[];
  total: number;
}

export interface PresignedUrlRequest {
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export interface PresignedUrlResponse {
  uploadUrl: string;
  assetId: string;
  s3Key: string;
}

// AI API types
export interface GenerateLayoutRequest {
  imageUrls: string[];
  style?: 'polaroid' | 'collage' | 'filmStrip' | 'journaling' | 'grid';
}

export interface LayoutOption {
  id: string;
  style: string;
  elements: Partial<Element>[];
  thumbnailUrl?: string;
  confidence: number;
}

export interface GenerateLayoutResponse {
  layouts: LayoutOption[];
}

export interface GenerateCaptionRequest {
  imageUrl: string;
  tone: 'cute' | 'aesthetic' | 'cinematic' | 'vintage' | 'poetic' | 'casual';
}

export interface GenerateCaptionResponse {
  captions: string[];
}

export interface GenerateStickerRequest {
  theme: 'nature' | 'emoji' | 'doodle' | 'vintage' | 'kawaii' | 'abstract';
  count?: number;
}

export interface GeneratedSticker {
  id: string;
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
}

export interface GenerateStickerResponse {
  stickers: GeneratedSticker[];
}

export interface SmartSuggestion {
  id: string;
  type: 'color' | 'sticker' | 'text' | 'layout';
  title: string;
  description: string;
  action: any; // Specific action data
}

export interface SmartSuggestionsRequest {
  projectId: string;
  pageId: string;
}

export interface SmartSuggestionsResponse {
  suggestions: SmartSuggestion[];
}

// Export API types
export interface ExportPdfRequest {
  projectId: string;
  pageRange?: { start: number; end: number };
  quality?: 'standard' | 'high';
}

export interface ExportZipRequest {
  projectId: string;
}

export interface ExportMp4Request {
  projectId: string;
  resolution?: '720p' | '1080p' | '4k';
  fps?: 30 | 60;
  includeAudio?: boolean;
  audioUrl?: string;
}

export interface ExportPngRequest {
  projectId: string;
  pageId: string;
  scale?: number;
}

export interface ExportResponse {
  downloadUrl: string;
  expiresAt: Date;
}

export interface ExportProgressResponse {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  downloadUrl?: string;
  error?: string;
}

// Share API types
export interface CreateShareRequest {
  projectId: string;
}

export interface ShareResponse {
  token: string;
  url: string;
  viewCount: number;
  createdAt: Date;
}

export interface SharedProjectResponse {
  project: Project;
  viewCount: number;
}

export interface RevokeShareResponse {
  success: boolean;
}
