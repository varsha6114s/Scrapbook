# Security Quick Reference

Quick reference guide for developers working with the security features.

## Environment Setup

```bash
# Required environment variables
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
```

## S3 Security Configuration

```bash
# Run once during setup
npm run configure-s3
```

This configures:
- ✅ Versioning (asset recovery)
- ✅ Bucket policies (access control)
- ✅ Encryption (AES-256)
- ✅ Public access blocking
- ✅ Lifecycle rules (cleanup)

## CSRF Protection

### Backend (Automatic)

CSRF tokens are automatically generated and validated:

```typescript
// Token generation (automatic on /api routes)
app.use('/api', setCsrfToken);

// Token validation (automatic for POST/PUT/DELETE/PATCH)
app.use('/api', verifyCsrfToken);
```

### Frontend Implementation

```typescript
// 1. Get CSRF token from response header
const response = await axios.get('/api/projects');
const csrfToken = response.headers['x-csrf-token'];

// 2. Include token in subsequent requests
await axios.post('/api/projects', data, {
  headers: {
    'X-CSRF-Token': csrfToken
  }
});

// 3. Store token for reuse
localStorage.setItem('csrf-token', csrfToken);
```

## File Upload Validation

### Supported File Types

**Images:**
- JPEG (`.jpg`, `.jpeg`)
- PNG (`.png`)
- GIF (`.gif`)
- WebP (`.webp`)

**Videos:**
- MP4 (`.mp4`)
- WebM (`.webm`)
- QuickTime (`.mov`)

### Size Limits

- Images: 25MB
- Videos: 100MB

### Usage

```typescript
// Validation is automatic via middleware
router.post('/upload', upload.array('files', 10), controller.upload);

// Manual validation if needed
import { validateUploadedFile } from '../middleware/upload.middleware';
validateUploadedFile(file);
```

## Rate Limiting

### Current Limits

- General API: 100 req/min
- Authentication: 5 req/15min
- File Uploads: 10 req/min
- AI Services: 10 req/min

### Apply to Routes

```typescript
import { apiLimiter, authLimiter, uploadLimiter, aiLimiter } from './middleware/rateLimit.middleware';

router.post('/login', authLimiter, controller.login);
router.post('/upload', uploadLimiter, controller.upload);
router.post('/ai/generate', aiLimiter, controller.generate);
```

## Security Headers

### Automatic Headers

All responses include:
- Content-Security-Policy
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Referrer-Policy: strict-origin-when-cross-origin
- Strict-Transport-Security (production only)

### Custom CSP

Modify in `src/middleware/security.middleware.ts`:

```typescript
const cspDirectives = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  // Add your directives
].join('; ');
```

## CORS Configuration

### Add Allowed Origin

```bash
# .env
ALLOWED_ORIGINS=http://localhost:5173,https://yourdomain.com
```

### Programmatic Check

```typescript
import { corsOptions } from './config/cors.config';
app.use(cors(corsOptions));
```

## S3 Presigned URLs

### Generate Upload URL

```typescript
import { getPresignedUploadUrl } from './utils/s3.util';

const uploadUrl = await getPresignedUploadUrl({
  key: 'assets/user123/file.jpg',
  expiresIn: 900, // 15 minutes (maximum)
  contentType: 'image/jpeg'
});
```

### Generate Download URL

```typescript
import { getSignedUrl } from './utils/s3.util';

const downloadUrl = await getSignedUrl({
  key: 'assets/user123/file.jpg',
  expiresIn: 900 // 15 minutes
});
```

## Input Sanitization

### Automatic Sanitization

All query params and body data are automatically sanitized:

```typescript
// Automatic via middleware
app.use(sanitizeInput);

// Removes: <, >, javascript:, event handlers
```

### Manual Sanitization

```typescript
import { sanitizeInput } from './middleware/security.middleware';

// Applied automatically, but can be used manually if needed
```

## Common Security Patterns

### Protected Route

```typescript
import { authenticateToken } from './middleware/auth.middleware';
import { apiLimiter } from './middleware/rateLimit.middleware';

router.post('/protected',
  authenticateToken,  // Require authentication
  apiLimiter,         // Rate limiting
  controller.action   // Your controller
);
```

### File Upload Route

```typescript
import { upload, validateUploadedFile } from './middleware/upload.middleware';
import { uploadLimiter } from './middleware/rateLimit.middleware';

router.post('/upload',
  authenticateToken,
  uploadLimiter,
  upload.array('files', 10),
  async (req, res) => {
    // Validate each file
    for (const file of req.files) {
      validateUploadedFile(file);
    }
    // Process files
  }
);
```

### Admin Route

```typescript
import { ipWhitelist } from './middleware/security.middleware';

router.post('/admin',
  authenticateToken,
  ipWhitelist(['127.0.0.1', '::1']),
  controller.adminAction
);
```

## Testing Security

### Test CSRF Protection

```bash
# Should fail (no CSRF token)
curl -X POST http://localhost:3001/api/projects \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test"}'

# Should succeed (with CSRF token)
curl -X POST http://localhost:3001/api/projects \
  -H "Authorization: Bearer <token>" \
  -H "X-CSRF-Token: <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test"}'
```

### Test Rate Limiting

```bash
# Send 101 requests (101st should be rate limited)
for i in {1..101}; do
  curl http://localhost:3001/api/projects
done
```

### Test File Upload

```bash
# Valid upload
curl -X POST http://localhost:3001/api/assets/upload \
  -H "Authorization: Bearer <token>" \
  -F "files=@image.jpg"

# Invalid file type (should fail)
curl -X POST http://localhost:3001/api/assets/upload \
  -H "Authorization: Bearer <token>" \
  -F "files=@malicious.exe"
```

## Troubleshooting

### CSRF Token Issues

**Problem:** "CSRF token missing" error

**Solution:**
1. Ensure client includes `X-CSRF-Token` header
2. Check token is obtained from response header
3. Verify cookies are enabled

### CORS Issues

**Problem:** "Not allowed by CORS" error

**Solution:**
1. Add origin to `ALLOWED_ORIGINS` in `.env`
2. Restart server after changing `.env`
3. Check origin matches exactly (including protocol and port)

### Rate Limit Issues

**Problem:** "Too many requests" error

**Solution:**
1. Wait for rate limit window to reset
2. Adjust limits in `rateLimit.middleware.ts` if needed
3. Check if behind proxy (set `trust proxy`)

### S3 Access Issues

**Problem:** "Access Denied" or "Forbidden" errors

**Solution:**
1. Run `npm run configure-s3` to apply security settings
2. Check AWS credentials are correct
3. Verify bucket policies allow your AWS account
4. Check presigned URL hasn't expired (15 min limit)

## Security Checklist

Before deploying to production:

- [ ] Change all default secrets
- [ ] Configure `ALLOWED_ORIGINS` for production
- [ ] Run `npm run configure-s3`
- [ ] Enable HTTPS
- [ ] Test CSRF protection
- [ ] Test rate limiting
- [ ] Test file upload validation
- [ ] Review CSP headers
- [ ] Set up monitoring
- [ ] Perform security audit

## Additional Resources

- Full documentation: `SECURITY.md`
- OWASP Top 10: https://owasp.org/www-project-top-ten/
- AWS S3 Security: https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html
- Express Security: https://expressjs.com/en/advanced/best-practice-security.html
