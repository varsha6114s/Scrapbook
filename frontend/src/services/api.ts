import axios from 'axios';
import type { AxiosInstance, AxiosError } from 'axios';
import type {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
  TokenPair,
  User,
} from '../types/auth';
import type {
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectListResponse,
  ProjectResponse,
  DuplicateProjectResponse,
  VersionListResponse,
  RestoreVersionResponse,
  UploadAssetResponse,
  AssetListResponse,
  PresignedUrlRequest,
  PresignedUrlResponse,
  GenerateLayoutRequest,
  GenerateLayoutResponse,
  GenerateCaptionRequest,
  GenerateCaptionResponse,
  GenerateStickerRequest,
  GenerateStickerResponse,
  SmartSuggestionsRequest,
  SmartSuggestionsResponse,
  ExportPdfRequest,
  ExportZipRequest,
  ExportMp4Request,
  ExportPngRequest,
  ExportResponse,
  ExportProgressResponse,
  CreateShareRequest,
  ShareResponse,
  SharedProjectResponse,
  RevokeShareResponse,
  PaginationParams,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<TokenPair> | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config;

        // If error is 401 and we haven't tried to refresh yet
        if (
          error.response?.status === 401 &&
          originalRequest &&
          !(originalRequest as any)._retry
        ) {
          (originalRequest as any)._retry = true;

          try {
            // Refresh token
            const tokens = await this.refreshAccessToken();

            // Update authorization header
            originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;

            // Retry original request
            return this.client(originalRequest);
          } catch (refreshError) {
            // Refresh failed, clear tokens and redirect to login
            this.clearTokens();
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Token management
  private getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  private setTokens(tokens: TokenPair): void {
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
  }

  private clearTokens(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  // Auth endpoints
  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>(
      '/api/auth/register',
      credentials
    );
    this.setTokens(response.data.tokens);
    return response.data;
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>(
      '/api/auth/login',
      credentials
    );
    this.setTokens(response.data.tokens);
    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await this.client.post('/api/auth/logout');
    } finally {
      this.clearTokens();
    }
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.client.get<{ user: User }>('/api/auth/me');
    return response.data.user;
  }

  async refreshAccessToken(): Promise<TokenPair> {
    // Prevent multiple simultaneous refresh requests
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const refreshToken = this.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post<{ tokens: TokenPair }>(
          `${API_BASE_URL}/api/auth/refresh`,
          { refreshToken }
        );

        this.setTokens(response.data.tokens);
        return response.data.tokens;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  // Project endpoints
  async getProjects(params?: PaginationParams): Promise<ProjectListResponse> {
    const response = await this.client.get<ProjectListResponse>('/api/projects', { params });
    return response.data;
  }

  async getProject(projectId: string): Promise<ProjectResponse> {
    const response = await this.client.get<ProjectResponse>(`/api/projects/${projectId}`);
    return response.data;
  }

  async createProject(data: CreateProjectRequest): Promise<ProjectResponse> {
    const response = await this.client.post<ProjectResponse>('/api/projects', data);
    return response.data;
  }

  async updateProject(projectId: string, data: UpdateProjectRequest): Promise<ProjectResponse> {
    const response = await this.client.put<ProjectResponse>(`/api/projects/${projectId}`, data);
    return response.data;
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.client.delete(`/api/projects/${projectId}`);
  }

  async duplicateProject(projectId: string): Promise<DuplicateProjectResponse> {
    const response = await this.client.post<DuplicateProjectResponse>(
      `/api/projects/${projectId}/duplicate`
    );
    return response.data;
  }

  // Version endpoints
  async getVersions(projectId: string): Promise<VersionListResponse> {
    const response = await this.client.get<VersionListResponse>(
      `/api/projects/${projectId}/versions`
    );
    return response.data;
  }

  async restoreVersion(projectId: string, versionId: string): Promise<RestoreVersionResponse> {
    const response = await this.client.post<RestoreVersionResponse>(
      `/api/projects/${projectId}/versions/${versionId}/restore`
    );
    return response.data;
  }

  // Asset endpoints
  async uploadAsset(file: File, projectId?: string): Promise<UploadAssetResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (projectId) {
      formData.append('projectId', projectId);
    }

    const response = await this.client.post<UploadAssetResponse>(
      '/api/assets/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  async getAssets(params?: PaginationParams): Promise<AssetListResponse> {
    const response = await this.client.get<AssetListResponse>('/api/assets', { params });
    return response.data;
  }

  async deleteAsset(assetId: string): Promise<void> {
    await this.client.delete(`/api/assets/${assetId}`);
  }

  async getPresignedUrl(data: PresignedUrlRequest): Promise<PresignedUrlResponse> {
    const response = await this.client.post<PresignedUrlResponse>(
      '/api/assets/presigned-url',
      data
    );
    return response.data;
  }

  async uploadToS3(presignedUrl: string, file: File): Promise<void> {
    await axios.put(presignedUrl, file, {
      headers: {
        'Content-Type': file.type,
      },
    });
  }

  // AI endpoints
  async generateLayout(data: GenerateLayoutRequest): Promise<GenerateLayoutResponse> {
    const response = await this.client.post<GenerateLayoutResponse>(
      '/api/ai/generate-layout',
      data
    );
    return response.data;
  }

  async generateCaption(data: GenerateCaptionRequest): Promise<GenerateCaptionResponse> {
    const response = await this.client.post<GenerateCaptionResponse>(
      '/api/ai/generate-caption',
      data
    );
    return response.data;
  }

  async generateSticker(data: GenerateStickerRequest): Promise<GenerateStickerResponse> {
    const response = await this.client.post<GenerateStickerResponse>(
      '/api/ai/generate-sticker',
      data
    );
    return response.data;
  }

  async getSmartSuggestions(data: SmartSuggestionsRequest): Promise<SmartSuggestionsResponse> {
    const response = await this.client.post<SmartSuggestionsResponse>(
      '/api/ai/suggest',
      data
    );
    return response.data;
  }

  // Export endpoints
  async exportPdf(data: ExportPdfRequest): Promise<ExportResponse> {
    const response = await this.client.post<ExportResponse>('/api/export/pdf', data);
    return response.data;
  }

  async exportZip(data: ExportZipRequest): Promise<ExportResponse> {
    const response = await this.client.post<ExportResponse>('/api/export/zip', data);
    return response.data;
  }

  async exportMp4(data: ExportMp4Request): Promise<ExportResponse> {
    const response = await this.client.post<ExportResponse>('/api/export/mp4', data);
    return response.data;
  }

  async exportPng(data: ExportPngRequest): Promise<ExportResponse> {
    const response = await this.client.post<ExportResponse>('/api/export/png', data);
    return response.data;
  }

  async getExportProgress(jobId: string): Promise<ExportProgressResponse> {
    const response = await this.client.get<ExportProgressResponse>(`/api/export/progress/${jobId}`);
    return response.data;
  }

  // Share endpoints
  async createShare(data: CreateShareRequest): Promise<ShareResponse> {
    const response = await this.client.post<ShareResponse>('/api/share/create', data);
    return response.data;
  }

  async revokeShare(token: string): Promise<RevokeShareResponse> {
    const response = await this.client.delete<RevokeShareResponse>(`/api/share/${token}`);
    return response.data;
  }

  async getSharedProject(token: string): Promise<SharedProjectResponse> {
    const response = await this.client.get<SharedProjectResponse>(`/api/share/${token}`);
    return response.data;
  }

  // Error handling helper
  handleError(error: unknown): string {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error?: string; message?: string }>;
      
      if (axiosError.response) {
        // Server responded with error
        const message = axiosError.response.data?.message || axiosError.response.data?.error;
        if (message) return message;
        
        switch (axiosError.response.status) {
          case 400:
            return 'Invalid request. Please check your input.';
          case 401:
            return 'Unauthorized. Please log in again.';
          case 403:
            return 'You do not have permission to perform this action.';
          case 404:
            return 'Resource not found.';
          case 429:
            return 'Too many requests. Please try again later.';
          case 500:
            return 'Server error. Please try again later.';
          default:
            return 'An error occurred. Please try again.';
        }
      } else if (axiosError.request) {
        // Request made but no response
        return 'Network error. Please check your connection.';
      }
    }
    
    return 'An unexpected error occurred.';
  }

  // Retry logic for failed requests
  async retryRequest<T>(
    requestFn: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
  ): Promise<T> {
    let lastError: unknown;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;
        
        // Don't retry on client errors (4xx)
        if (axios.isAxiosError(error) && error.response?.status && error.response.status < 500) {
          throw error;
        }
        
        // Wait before retrying (exponential backoff)
        if (attempt < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, delayMs * Math.pow(2, attempt)));
        }
      }
    }
    
    throw lastError;
  }
}

export const apiClient = new ApiClient();
