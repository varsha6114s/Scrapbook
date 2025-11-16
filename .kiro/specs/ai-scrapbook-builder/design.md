# Design Document

## Overview

The AI-Powered Scrapbook Builder is a full-stack web application built with React, Node.js, and cloud services. The system architecture follows a clean separation between presentation, business logic, and data layers. The frontend uses React with Konva.js for canvas rendering, Tailwind CSS for styling, and Framer Motion for animations. The backend is built with Node.js/Express and integrates with AWS S3 for asset storage, PostgreSQL for relational data, and OpenAI/Replicate APIs for AI features. The application implements a hybrid storage strategy with IndexedDB for local autosaving and cloud synchronization for cross-device access.

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend - React SPA"
        UI[UI Components]
        Canvas[Konva Canvas Editor]
        State[Context State Management]
        IDB[(IndexedDB)]
        
        UI --> State
        Canvas --> State
        State --> IDB
    end
    
    subgraph "Backend - Node.js/Express"
        API[REST API Layer]
        Auth[Auth Middleware]
        Services[Business Services]
        
        API --> Auth
        Auth --> Services
    end
    
    subgraph "Data Layer"
        PG[(PostgreSQL)]
        S3[(AWS S3)]
        Redis[(Redis Cache)]
    end
    
    subgraph "AI Services"
        OpenAI[OpenAI API]
        Replicate[Replicate API]
        Vision[Vision Analysis]
    end
    
    UI --> API
    Canvas --> API
    Services --> PG
    Services --> S3
    Services --> Redis
    Services --> OpenAI
    Services --> Replicate
    Services --> Vision
```

### Technology Stack

**Frontend:**
- React 18.x with TypeScript
- Konva.js + react-konva for canvas rendering
- Tailwind CSS for styling
- Framer Motion for animations
- Zustand or Context API for state management
- IndexedDB (via idb library) for local storage
- Axios for HTTP requests
- React Query for server state management

**Backend:**
- Node.js 20.x with Express
- TypeScript for type safety
- PostgreSQL 15.x for relational data
- Redis for caching and session storage
- AWS S3 for asset storage
- JWT for authentication
- Multer for file uploads
- Sharp for image processing

**AI Services:**
- OpenAI GPT-4 Vision for image analysis and caption generation
- OpenAI DALL-E 3 for sticker generation
- Custom layout algorithm with ML-based composition analysis

**DevOps:**
- Docker for containerization
- GitHub Actions for CI/CD
- AWS EC2/ECS for hosting
- CloudFront for CDN
- Route53 for DNS

## Components and Interfaces

### Frontend Component Architecture

```
src/
├── components/
│   ├── canvas/
│   │   ├── CanvasEditor.tsx          # Main canvas component
│   │   ├── CanvasElement.tsx         # Individual element wrapper
│   │   ├── TransformControls.tsx     # Resize/rotate handles
│   │   ├── DrawingTools.tsx          # Brush/pen tools
│   │   └── AnimationControls.tsx     # Animation settings
│   ├── sidebar/
│   │   ├── PageThumbnails.tsx        # Left sidebar pages
│   │   ├── StyleEditor.tsx           # Right sidebar styles
│   │   ├── AssetLibrary.tsx          # Media browser
│   │   └── AIPanel.tsx               # AI tools panel
│   ├── toolbar/
│   │   ├── MainToolbar.tsx           # Bottom toolbar
│   │   ├── UploadButton.tsx          # File upload
│   │   └── ZoomControls.tsx          # Zoom in/out
│   ├── modals/
│   │   ├── ExportModal.tsx           # Export options
│   │   ├── ShareModal.tsx            # Share link generator
│   │   └── VersionHistoryModal.tsx   # Version timeline
│   ├── archive/
│   │   ├── ProjectGrid.tsx           # Archive grid view
│   │   ├── ProjectCard.tsx           # Project thumbnail
│   │   └── FilterBar.tsx             # Tag filters
│   └── ui/
│       ├── Button.tsx                # Reusable button
│       ├── Input.tsx                 # Form inputs
│       ├── Modal.tsx                 # Modal wrapper
│       └── GlassPanel.tsx            # Glassmorphism panel
├── contexts/
│   ├── ProjectContext.tsx            # Global project state
│   ├── AuthContext.tsx               # User authentication
│   └── UIContext.tsx                 # UI preferences
├── hooks/
│   ├── useAutosave.ts                # Autosave logic
│   ├── useCloudSync.ts               # Cloud sync logic
│   ├── useCanvas.ts                  # Canvas operations
│   ├── useAI.ts                      # AI service calls
│   └── useExport.ts                  # Export functionality
├── services/
│   ├── api.ts                        # API client
│   ├── storage.ts                    # IndexedDB wrapper
│   ├── canvas.ts                     # Canvas utilities
│   └── export.ts                     # Export utilities
└── types/
    ├── project.ts                    # Project types
    ├── element.ts                    # Element types
    └── api.ts                        # API types
```

### Backend API Architecture

```
server/
├── src/
│   ├── routes/
│   │   ├── auth.routes.ts            # Authentication endpoints
│   │   ├── project.routes.ts         # Project CRUD
│   │   ├── asset.routes.ts           # Asset management
│   │   ├── ai.routes.ts              # AI service endpoints
│   │   └── export.routes.ts          # Export endpoints
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── project.controller.ts
│   │   ├── asset.controller.ts
│   │   ├── ai.controller.ts
│   │   └── export.controller.ts
│   ├── services/
│   │   ├── auth.service.ts           # JWT & session logic
│   │   ├── project.service.ts        # Project business logic
│   │   ├── storage.service.ts        # S3 operations
│   │   ├── ai.service.ts             # AI integrations
│   │   ├── export.service.ts         # Export generation
│   │   └── cache.service.ts          # Redis caching
│   ├── middleware/
│   │   ├── auth.middleware.ts        # JWT verification
│   │   ├── upload.middleware.ts      # File upload handling
│   │   ├── rateLimit.middleware.ts   # Rate limiting
│   │   └── error.middleware.ts       # Error handling
│   ├── models/
│   │   ├── User.model.ts             # User schema
│   │   ├── Project.model.ts          # Project schema
│   │   ├── Asset.model.ts            # Asset schema
│   │   └── Version.model.ts          # Version schema
│   ├── utils/
│   │   ├── jwt.util.ts               # JWT helpers
│   │   ├── s3.util.ts                # S3 helpers
│   │   └── validation.util.ts        # Input validation
│   └── config/
│       ├── database.config.ts        # DB connection
│       ├── redis.config.ts           # Redis connection
│       └── aws.config.ts             # AWS SDK config
└── tests/
    ├── unit/
    └── integration/
```

### Key Interfaces

**Project Data Model:**

```typescript
interface Project {
  id: string;
  userId: string;
  title: string;
  description?: string;
  tags: string[];
  coverImageUrl: string;
  pages: Page[];
  metadata: ProjectMetadata;
  createdAt: Date;
  updatedAt: Date;
  syncedAt?: Date;
}

interface Page {
  id: string;
  order: number;
  width: number;
  height: number;
  backgroundColor: string;
  elements: Element[];
}

interface Element {
  id: string;
  type: 'image' | 'text' | 'sticker' | 'video' | 'drawing';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  opacity: number;
  locked: boolean;
  animation?: Animation;
  // Type-specific properties
  properties: ImageProperties | TextProperties | DrawingProperties;
}

interface ImageProperties {
  assetId: string;
  url: string;
  filters: ImageFilters;
  crop?: CropData;
  shadow?: ShadowEffect;
}

interface TextProperties {
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  color: string;
  align: 'left' | 'center' | 'right';
  lineHeight: number;
}

interface DrawingProperties {
  paths: Path[];
  strokeColor: string;
  strokeWidth: number;
  opacity: number;
}

interface Animation {
  type: 'sparkle' | 'bounce' | 'glow' | 'fade' | 'slide';
  duration: number;
  delay: number;
  easing: string;
  trigger: 'load' | 'hover' | 'click';
}

interface ProjectMetadata {
  version: number;
  lastEditedPage: number;
  totalAssets: number;
  totalSize: number;
  viewCount: number;
  shareToken?: string;
}
```

**API Endpoints:**

```typescript
// Authentication
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
POST   /api/auth/refresh

// Projects
GET    /api/projects                    // List all user projects
GET    /api/projects/:id                // Get project by ID
POST   /api/projects                    // Create new project
PUT    /api/projects/:id                // Update project
DELETE /api/projects/:id                // Delete project
POST   /api/projects/:id/duplicate      // Duplicate project
GET    /api/projects/:id/versions       // Get version history
POST   /api/projects/:id/versions/:versionId/restore  // Restore version

// Assets
POST   /api/assets/upload               // Upload asset
GET    /api/assets                      // List user assets
DELETE /api/assets/:id                  // Delete asset
POST   /api/assets/presigned-url        // Get presigned S3 URL

// AI Services
POST   /api/ai/generate-layout          // Generate layout from images
POST   /api/ai/generate-caption         // Generate caption for image
POST   /api/ai/generate-sticker         // Generate custom sticker
POST   /api/ai/suggest                  // Get smart suggestions

// Export
POST   /api/export/pdf                  // Export as PDF
POST   /api/export/zip                  // Export as ZIP
POST   /api/export/mp4                  // Export as MP4
POST   /api/export/png                  // Export page as PNG

// Sharing
POST   /api/share/create                // Create shareable link
DELETE /api/share/:token                // Revoke shareable link
GET    /api/share/:token                // View shared project (public)
```

## Data Models

### Database Schema (PostgreSQL)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  tags TEXT[],
  cover_image_url TEXT,
  project_data JSONB NOT NULL,  -- Full project JSON
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  synced_at TIMESTAMP,
  INDEX idx_user_projects (user_id, created_at DESC),
  INDEX idx_project_tags (tags)
);

-- Assets table
CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  filename VARCHAR(255) NOT NULL,
  original_filename VARCHAR(255),
  mime_type VARCHAR(100),
  size_bytes BIGINT,
  width INTEGER,
  height INTEGER,
  s3_key TEXT NOT NULL,
  s3_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_user_assets (user_id, created_at DESC),
  INDEX idx_project_assets (project_id)
);

-- Versions table
CREATE TABLE versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  project_data JSONB NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_project_versions (project_id, version_number DESC)
);

-- Shares table
CREATE TABLE shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  token VARCHAR(12) UNIQUE NOT NULL,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  revoked_at TIMESTAMP,
  INDEX idx_share_token (token)
);

-- AI generations table (for tracking usage)
CREATE TABLE ai_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,  -- 'layout', 'caption', 'sticker'
  input_data JSONB,
  output_data JSONB,
  cost_credits DECIMAL(10, 4),
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_user_ai_usage (user_id, created_at DESC)
);
```

### IndexedDB Schema (Frontend)

```typescript
// Database: scrapbook-builder
// Version: 1

// Object Store: projects
interface IDBProject {
  id: string;              // Primary key
  data: Project;           // Full project object
  lastSaved: Date;
  syncStatus: 'synced' | 'pending' | 'conflict';
}

// Object Store: autosaves
interface IDBAutosave {
  projectId: string;       // Primary key
  versions: {
    timestamp: Date;
    data: Project;
  }[];                     // Last 10 autosaves
}

// Object Store: assets
interface IDBAsset {
  id: string;              // Primary key
  blob: Blob;              // Actual file data
  metadata: {
    filename: string;
    mimeType: string;
    size: number;
  };
  uploaded: boolean;
  s3Url?: string;
}
```

## Error Handling

### Frontend Error Handling

**Error Boundary Component:**
```typescript
class ErrorBoundary extends React.Component {
  // Catches React rendering errors
  // Displays fallback UI
  // Logs errors to monitoring service
}
```

**API Error Handling:**
```typescript
// Centralized error handler in API client
const handleApiError = (error: AxiosError) => {
  if (error.response?.status === 401) {
    // Redirect to login
  } else if (error.response?.status === 429) {
    // Show rate limit message
  } else if (error.response?.status >= 500) {
    // Show server error message
  }
  // Log to error tracking service
};
```

**Canvas Error Recovery:**
- Implement try-catch around all canvas operations
- Fallback to previous state on render errors
- Display user-friendly error messages
- Offer "Reset Canvas" option for critical failures

### Backend Error Handling

**Global Error Middleware:**
```typescript
app.use((err, req, res, next) => {
  logger.error(err);
  
  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message });
  }
  
  if (err instanceof AuthenticationError) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  if (err instanceof NotFoundError) {
    return res.status(404).json({ error: 'Resource not found' });
  }
  
  // Default to 500
  res.status(500).json({ error: 'Internal server error' });
});
```

**Service-Level Error Handling:**
- Wrap all async operations in try-catch
- Implement retry logic for transient failures (S3, AI APIs)
- Use circuit breaker pattern for external services
- Log all errors with context (user ID, request ID, stack trace)

**Database Error Handling:**
- Handle connection failures with reconnection logic
- Implement transaction rollback on errors
- Validate data before database operations
- Use prepared statements to prevent SQL injection

## Testing Strategy

### Frontend Testing

**Unit Tests (Jest + React Testing Library):**
- Test individual components in isolation
- Test custom hooks (useAutosave, useCloudSync, etc.)
- Test utility functions (canvas helpers, export utilities)
- Target: 80% code coverage

**Integration Tests:**
- Test component interactions (canvas + toolbar)
- Test state management flows
- Test API integration with mocked responses
- Test IndexedDB operations

**E2E Tests (Playwright):**
- Test complete user flows:
  - Create new project → Add elements → Save → Export
  - Upload images → Generate AI layout → Apply → Save
  - Create project → Share → View shared link
- Test cross-browser compatibility (Chrome, Firefox, Safari)
- Test responsive design on different screen sizes

**Visual Regression Tests:**
- Snapshot testing for UI components
- Canvas rendering consistency tests
- Animation playback tests

### Backend Testing

**Unit Tests (Jest):**
- Test service layer functions
- Test utility functions
- Test middleware
- Target: 85% code coverage

**Integration Tests:**
- Test API endpoints with test database
- Test S3 upload/download flows
- Test AI service integrations (with mocks)
- Test authentication flows

**Load Tests (Artillery/k6):**
- Test concurrent user scenarios
- Test file upload performance
- Test export generation under load
- Target: 100 concurrent users, <2s response time

### AI Service Testing

**Mock AI Responses:**
- Create fixture data for AI responses
- Test error handling when AI services fail
- Test timeout scenarios
- Test rate limiting

**Quality Tests:**
- Manual review of AI-generated layouts
- Caption quality assessment
- Sticker generation consistency
- A/B testing different prompts

## Performance Optimization

### Frontend Performance

**Canvas Optimization:**
- Use Konva's layer caching for static elements
- Implement virtual scrolling for page thumbnails
- Debounce canvas re-renders during drag operations
- Use Web Workers for heavy computations (export, filters)
- Lazy load images with progressive loading

**Bundle Optimization:**
- Code splitting by route
- Lazy load heavy dependencies (Konva, Framer Motion)
- Tree shaking unused code
- Compress assets with Brotli
- Target: <500KB initial bundle, <2s First Contentful Paint

**State Management:**
- Memoize expensive computations with useMemo
- Use React.memo for pure components
- Implement selective re-rendering
- Debounce autosave operations

### Backend Performance

**Database Optimization:**
- Index frequently queried columns
- Use connection pooling (pg-pool)
- Implement query result caching with Redis
- Optimize JSONB queries with GIN indexes
- Use read replicas for heavy read operations

**API Optimization:**
- Implement response compression (gzip)
- Use ETags for caching
- Implement pagination for list endpoints
- Rate limit expensive operations
- Use CDN for static assets

**S3 Optimization:**
- Use CloudFront CDN for asset delivery
- Implement multipart uploads for large files
- Generate thumbnails asynchronously
- Use S3 Transfer Acceleration for uploads

### AI Service Optimization

**Caching Strategy:**
- Cache AI-generated layouts for similar image sets
- Cache generated stickers by theme
- Implement semantic caching for captions
- Use Redis for cache storage with TTL

**Batch Processing:**
- Queue AI requests for batch processing
- Implement priority queue for user-facing requests
- Use background jobs for non-urgent generations

## Security Considerations

**Authentication & Authorization:**
- JWT tokens with 24-hour expiration
- Refresh token rotation
- CSRF protection for state-changing operations
- Role-based access control (future: team features)

**Data Protection:**
- Encrypt sensitive data at rest (AES-256)
- Use HTTPS/TLS 1.3 for all communications
- Sanitize user inputs to prevent XSS
- Validate file uploads (magic number checking)
- Implement Content Security Policy headers

**API Security:**
- Rate limiting (100 req/min per user)
- Request size limits (25MB for images, 100MB for videos)
- API key rotation for AI services
- Audit logging for sensitive operations

**S3 Security:**
- Use presigned URLs with short expiration (15 minutes)
- Implement bucket policies for access control
- Enable S3 versioning for asset recovery
- Use separate buckets for public/private assets

## Deployment Architecture

**Infrastructure:**
```
┌─────────────────┐
│   CloudFront    │  CDN for static assets
└────────┬────────┘
         │
┌────────▼────────┐
│   S3 Bucket     │  React build artifacts
└─────────────────┘

┌─────────────────┐
│  Load Balancer  │  Distribute traffic
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼──┐  ┌──▼───┐
│ EC2  │  │ EC2  │  Node.js servers
└───┬──┘  └──┬───┘
    │        │
    └────┬───┘
         │
┌────────▼────────┐
│   PostgreSQL    │  RDS instance
└─────────────────┘

┌─────────────────┐
│   Redis Cache   │  ElastiCache
└─────────────────┘

┌─────────────────┐
│   S3 Bucket     │  User assets
└─────────────────┘
```

**CI/CD Pipeline:**
1. Push to GitHub
2. GitHub Actions triggers
3. Run tests (unit, integration)
4. Build Docker images
5. Push to ECR
6. Deploy to staging
7. Run E2E tests
8. Manual approval
9. Deploy to production
10. Health checks

**Monitoring:**
- Application logs (CloudWatch)
- Error tracking (Sentry)
- Performance monitoring (New Relic/DataDog)
- Uptime monitoring (Pingdom)
- User analytics (Mixpanel/Amplitude)

## AI Integration Details

### Layout Generator

**Algorithm:**
1. Analyze uploaded images (aspect ratios, dominant colors, content)
2. Use GPT-4 Vision to identify image subjects and themes
3. Apply layout templates based on image count and themes
4. Calculate optimal positions using grid system
5. Add aesthetic variations (rotation, overlap, spacing)
6. Return 3-5 layout options with confidence scores

**Layout Templates:**
- Polaroid Grid: Images in polaroid frames with rotation
- Film Strip: Horizontal/vertical film strip layout
- Collage: Overlapping images with varied sizes
- Journaling: Images with text areas
- Scrapbook Classic: Asymmetric layout with decorative elements

### Caption Writer

**Implementation:**
```typescript
const generateCaption = async (imageUrl: string, tone: string) => {
  const prompt = `Analyze this image and write a ${tone} caption. 
                  Keep it between 20-200 characters. 
                  Make it feel authentic and personal.`;
  
  const response = await openai.chat.completions.create({
    model: "gpt-4-vision-preview",
    messages: [{
      role: "user",
      content: [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: imageUrl } }
      ]
    }],
    max_tokens: 100
  });
  
  return response.choices[0].message.content;
};
```

### Sticker Generator

**Implementation:**
```typescript
const generateSticker = async (theme: string) => {
  const prompt = `Create a cute ${theme} sticker with transparent background. 
                  Simple, clean design suitable for scrapbooking. 
                  PNG format, 512x512px.`;
  
  const response = await openai.images.generate({
    model: "dall-e-3",
    prompt: prompt,
    size: "1024x1024",
    quality: "standard",
    n: 1
  });
  
  // Download image, remove background, resize to 512x512
  const processedImage = await processSticker(response.data[0].url);
  
  return processedImage;
};
```

## Export Implementation

### PDF Export

**Library:** jsPDF + html2canvas

**Process:**
1. Render each page to canvas at 2x resolution
2. Convert canvas to image data
3. Create PDF with page dimensions
4. Add each page as image to PDF
5. Generate and download PDF file

### MP4 Export

**Library:** ffmpeg.wasm (client-side) or ffmpeg (server-side)

**Process:**
1. Render each page with animations to canvas
2. Capture frames at 30fps during page transitions
3. Encode frames to MP4 using H.264 codec
4. Add audio track (optional background music)
5. Generate and download video file

**Server-side approach preferred for performance**

### ZIP Export

**Library:** JSZip

**Process:**
1. Serialize project to JSON
2. Collect all asset URLs
3. Download assets as blobs
4. Create ZIP structure:
   ```
   project-name.zip
   ├── project.json
   ├── assets/
   │   ├── image1.jpg
   │   ├── image2.png
   │   └── sticker1.png
   └── README.txt
   ```
5. Generate and download ZIP file

## Autosave & Sync Implementation

### Autosave Hook

```typescript
const useAutosave = (project: Project, interval = 3000) => {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const timeoutRef = useRef<NodeJS.Timeout>();
  
  useEffect(() => {
    // Debounce saves
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    setSaveStatus('saving');
    
    timeoutRef.current = setTimeout(async () => {
      try {
        await saveToIndexedDB(project);
        setSaveStatus('saved');
        
        // Trigger cloud sync
        queueCloudSync(project.id);
      } catch (error) {
        setSaveStatus('error');
      }
    }, interval);
    
    return () => clearTimeout(timeoutRef.current);
  }, [project]);
  
  return saveStatus;
};
```

### Cloud Sync Hook

```typescript
const useCloudSync = () => {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced');
  const syncQueue = useRef<Set<string>>(new Set());
  
  const queueSync = (projectId: string) => {
    syncQueue.current.add(projectId);
    processQueue();
  };
  
  const processQueue = async () => {
    if (syncQueue.current.size === 0) return;
    
    setSyncStatus('syncing');
    
    for (const projectId of syncQueue.current) {
      try {
        const project = await getFromIndexedDB(projectId);
        await api.saveProject(project);
        syncQueue.current.delete(projectId);
      } catch (error) {
        // Retry with exponential backoff
        retrySync(projectId);
      }
    }
    
    setSyncStatus(syncQueue.current.size > 0 ? 'pending' : 'synced');
  };
  
  return { syncStatus, queueSync };
};
```

This design provides a comprehensive, production-ready architecture for the AI-Powered Scrapbook Builder with all requested features, modern UI/UX, and robust technical implementation.
