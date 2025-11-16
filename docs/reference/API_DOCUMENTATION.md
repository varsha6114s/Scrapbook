# API Documentation

## Base URL

```
Development: http://localhost:3001
Production: https://api.scrapbook-builder.com
```

## Authentication

All endpoints except public share views require JWT authentication.

### Headers

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Authentication Endpoints

#### Register User

```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response:** `201 Created`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token",
  "refreshToken": "refresh_token"
}
```

#### Login

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "jwt_token",
  "refreshToken": "refresh_token"
}
```

#### Refresh Token

```http
POST /api/auth/refresh
```

**Request Body:**
```json
{
  "refreshToken": "refresh_token"
}
```

**Response:** `200 OK`
```json
{
  "token": "new_jwt_token",
  "refreshToken": "new_refresh_token"
}
```

#### Get Current User

```http
GET /api/auth/me
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "avatarUrl": "https://...",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### Logout

```http
POST /api/auth/logout
```

**Response:** `200 OK`
```json
{
  "message": "Logged out successfully"
}
```

---

## Project Endpoints

### List Projects

```http
GET /api/projects?page=1&limit=20&tags=travel,friends&sort=createdAt&order=desc
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `tags` (optional): Comma-separated tags to filter
- `sort` (optional): Sort field (createdAt, updatedAt, title)
- `order` (optional): Sort order (asc, desc)

**Response:** `200 OK`
```json
{
  "projects": [
    {
      "id": "uuid",
      "title": "Summer Vacation 2024",
      "description": "Beach trip memories",
      "tags": ["travel", "summer"],
      "coverImageUrl": "https://...",
      "pageCount": 5,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-02T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

### Get Project

```http
GET /api/projects/:id
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "userId": "uuid",
  "title": "Summer Vacation 2024",
  "description": "Beach trip memories",
  "tags": ["travel", "summer"],
  "coverImageUrl": "https://...",
  "pages": [
    {
      "id": "page-1",
      "order": 0,
      "width": 1920,
      "height": 1080,
      "backgroundColor": "#ffffff",
      "elements": [
        {
          "id": "element-1",
          "type": "image",
          "x": 100,
          "y": 100,
          "width": 400,
          "height": 300,
          "rotation": 0,
          "zIndex": 1,
          "opacity": 1,
          "locked": false,
          "properties": {
            "assetId": "uuid",
            "url": "https://...",
            "filters": {
              "brightness": 1,
              "contrast": 1,
              "saturation": 1,
              "blur": 0
            }
          }
        }
      ]
    }
  ],
  "metadata": {
    "version": 1,
    "lastEditedPage": 0,
    "totalAssets": 10,
    "totalSize": 5242880
  },
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-02T00:00:00.000Z"
}
```

### Create Project

```http
POST /api/projects
```

**Request Body:**
```json
{
  "title": "New Scrapbook",
  "description": "My new project",
  "tags": ["personal"],
  "pages": [
    {
      "width": 1920,
      "height": 1080,
      "backgroundColor": "#ffffff",
      "elements": []
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "title": "New Scrapbook",
  "description": "My new project",
  "tags": ["personal"],
  "pages": [...],
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Update Project

```http
PUT /api/projects/:id
```

**Request Body:** (Same as Create Project)

**Response:** `200 OK`

### Delete Project

```http
DELETE /api/projects/:id
```

**Response:** `204 No Content`

### Duplicate Project

```http
POST /api/projects/:id/duplicate
```

**Request Body:**
```json
{
  "title": "Copy of Summer Vacation"
}
```

**Response:** `201 Created`

---

## Version History Endpoints

### Get Version History

```http
GET /api/projects/:id/versions
```

**Response:** `200 OK`
```json
{
  "versions": [
    {
      "id": "uuid",
      "projectId": "uuid",
      "versionNumber": 3,
      "thumbnailUrl": "https://...",
      "createdAt": "2024-01-03T00:00:00.000Z"
    },
    {
      "id": "uuid",
      "projectId": "uuid",
      "versionNumber": 2,
      "thumbnailUrl": "https://...",
      "createdAt": "2024-01-02T00:00:00.000Z"
    }
  ]
}
```

### Restore Version

```http
POST /api/projects/:id/versions/:versionId/restore
```

**Response:** `200 OK`
```json
{
  "message": "Version restored successfully",
  "project": { ... }
}
```

---

## Asset Endpoints

### Upload Asset

```http
POST /api/assets/upload
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: File to upload (image or video)
- `projectId` (optional): Associate with project

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "filename": "beach-photo.jpg",
  "originalFilename": "IMG_1234.jpg",
  "mimeType": "image/jpeg",
  "sizeBytes": 2048576,
  "width": 1920,
  "height": 1080,
  "s3Url": "https://...",
  "thumbnailUrl": "https://...",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Get Presigned URL

```http
POST /api/assets/presigned-url
```

**Request Body:**
```json
{
  "filename": "photo.jpg",
  "mimeType": "image/jpeg",
  "sizeBytes": 2048576
}
```

**Response:** `200 OK`
```json
{
  "uploadUrl": "https://s3.amazonaws.com/...",
  "assetId": "uuid",
  "expiresIn": 900
}
```

### List Assets

```http
GET /api/assets?page=1&limit=50&type=image&sort=createdAt
```

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `type` (optional): Filter by type (image, video)
- `sort` (optional): Sort field

**Response:** `200 OK`
```json
{
  "assets": [
    {
      "id": "uuid",
      "filename": "beach-photo.jpg",
      "mimeType": "image/jpeg",
      "sizeBytes": 2048576,
      "width": 1920,
      "height": 1080,
      "thumbnailUrl": "https://...",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 120,
    "totalPages": 3
  }
}
```

### Delete Asset

```http
DELETE /api/assets/:id
```

**Response:** `204 No Content`

---

## AI Endpoints

### Generate Layout

```http
POST /api/ai/generate-layout
```

**Request Body:**
```json
{
  "imageUrls": [
    "https://...",
    "https://...",
    "https://..."
  ],
  "style": "polaroid"
}
```

**Response:** `200 OK`
```json
{
  "layouts": [
    {
      "id": "layout-1",
      "style": "polaroid",
      "elements": [
        {
          "imageUrl": "https://...",
          "x": 100,
          "y": 100,
          "width": 400,
          "height": 300,
          "rotation": -5
        }
      ],
      "confidence": 0.95
    }
  ],
  "processingTime": 3.2
}
```

### Generate Caption

```http
POST /api/ai/generate-caption
```

**Request Body:**
```json
{
  "imageUrl": "https://...",
  "tone": "aesthetic"
}
```

**Response:** `200 OK`
```json
{
  "captions": [
    {
      "text": "Golden hour magic ✨",
      "length": 21,
      "tone": "aesthetic"
    },
    {
      "text": "Chasing sunsets and dreams",
      "length": 27,
      "tone": "aesthetic"
    }
  ],
  "processingTime": 2.1
}
```

### Generate Sticker

```http
POST /api/ai/generate-sticker
```

**Request Body:**
```json
{
  "theme": "nature",
  "count": 4
}
```

**Response:** `200 OK`
```json
{
  "stickers": [
    {
      "id": "sticker-1",
      "url": "https://...",
      "theme": "nature",
      "width": 512,
      "height": 512
    }
  ],
  "processingTime": 8.5
}
```

### Get Suggestions

```http
POST /api/ai/suggest
```

**Request Body:**
```json
{
  "projectId": "uuid",
  "pageId": "page-1",
  "context": {
    "elementCount": 3,
    "colors": ["#ff6b6b", "#4ecdc4"],
    "theme": "summer"
  }
}
```

**Response:** `200 OK`
```json
{
  "suggestions": [
    {
      "type": "color",
      "title": "Add complementary colors",
      "description": "Try adding warm orange tones",
      "action": {
        "type": "add_element",
        "data": { ... }
      }
    },
    {
      "type": "layout",
      "title": "Balance your composition",
      "description": "Move elements to the right",
      "action": {
        "type": "adjust_layout",
        "data": { ... }
      }
    }
  ]
}
```

---

## Export Endpoints

### Export as PDF

```http
POST /api/export/pdf
```

**Request Body:**
```json
{
  "projectId": "uuid",
  "options": {
    "quality": "high",
    "pageRange": "all"
  }
}
```

**Response:** `200 OK`
```json
{
  "downloadUrl": "https://...",
  "expiresIn": 3600,
  "fileSize": 5242880
}
```

### Export as ZIP

```http
POST /api/export/zip
```

**Request Body:**
```json
{
  "projectId": "uuid"
}
```

**Response:** `200 OK`
```json
{
  "downloadUrl": "https://...",
  "expiresIn": 3600,
  "fileSize": 10485760
}
```

### Export as MP4

```http
POST /api/export/mp4
```

**Request Body:**
```json
{
  "projectId": "uuid",
  "options": {
    "resolution": "1080p",
    "fps": 30,
    "includeAudio": false
  }
}
```

**Response:** `200 OK`
```json
{
  "downloadUrl": "https://...",
  "expiresIn": 3600,
  "fileSize": 20971520
}
```

### Export as PNG

```http
POST /api/export/png
```

**Request Body:**
```json
{
  "projectId": "uuid",
  "pageId": "page-1",
  "options": {
    "scale": 2
  }
}
```

**Response:** `200 OK`
```json
{
  "downloadUrl": "https://...",
  "expiresIn": 3600,
  "fileSize": 2097152
}
```

---

## Share Endpoints

### Create Share Link

```http
POST /api/share/create
```

**Request Body:**
```json
{
  "projectId": "uuid"
}
```

**Response:** `201 Created`
```json
{
  "token": "abc123xyz789",
  "shareUrl": "https://scrapbook-builder.com/share/abc123xyz789",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Revoke Share Link

```http
DELETE /api/share/:token
```

**Response:** `204 No Content`

### View Shared Project (Public)

```http
GET /api/share/:token
```

**No authentication required**

**Response:** `200 OK`
```json
{
  "project": {
    "title": "Summer Vacation 2024",
    "pages": [...],
    "viewCount": 42
  }
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Validation error",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Invalid or expired token"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden",
  "message": "You don't have permission to access this resource"
}
```

### 404 Not Found
```json
{
  "error": "Not found",
  "message": "Resource not found"
}
```

### 429 Too Many Requests
```json
{
  "error": "Rate limit exceeded",
  "message": "Too many requests, please try again later",
  "retryAfter": 60
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

---

## Rate Limiting

- **Default:** 100 requests per minute per user
- **AI Endpoints:** 10 requests per minute per user
- **Export Endpoints:** 5 requests per minute per user
- **Upload Endpoints:** 20 requests per minute per user

Rate limit headers are included in all responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

---

## File Upload Limits

- **Images:** Maximum 25 MB (JPEG, PNG, GIF, WebP)
- **Videos:** Maximum 100 MB (MP4, WebM, MOV)
- **Supported formats:**
  - Images: JPEG, PNG, GIF, WebP
  - Videos: MP4, WebM, MOV

---

## Pagination

List endpoints support pagination with the following query parameters:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

Response includes pagination metadata:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

## Webhooks (Future Feature)

Webhook support for project events will be added in a future release.

---

## API Versioning

The API is currently at version 1. Future versions will be accessible via:
```
/api/v2/...
```

---

## Support

For API support, please contact:
- Email: api-support@scrapbook-builder.com
- Documentation: https://docs.scrapbook-builder.com
- Status Page: https://status.scrapbook-builder.com
