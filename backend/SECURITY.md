# Security Implementation Guide

This document outlines the security measures implemented in the AI Scrapbook Builder backend.

## Table of Contents

1. [File Upload Security](#file-upload-security)
2. [API Security](#api-security)
3. [S3 Security](#s3-security)
4. [Authentication & Authorization](#authentication--authorization)
5. [Security Best Practices](#security-best-practices)

## File Upload Security

### Magic Number Validation

All uploaded files are validated using magic number (file signature) checking to ensure the file content matches the declared MIME type.

**Supported File Types:**
- Images: JPEG, PNG, GIF, WebP
- Videos: MP4, WebM, QuickTime

**Implementation:** `src/middleware/upload.middleware.ts`

```typescript
// Example: JPEG files must start with FF D8 FF
validateFileType(buffer, 'image/jpeg')
```

### File Size Limits

- **Images:** Maximum 25MB
- **Videos:** Maximum 100MB

These limits are enforced at the middleware level before processing.

### Filename Sanitization

All filenames are sanitized to prevent path traversal attacks:
- Remove directory components
- Strip special characters
- Keep only alphanumeric, dots, dashes, and underscores

### Malicious Content Scanning

Basic pattern matching detects suspicious content:
- PHP code blocks
- Script tags
- Eval statements

**Note:** For production, consider integrating with ClamAV or similar antivirus solutions.

## API Security

### Rate Limiting

Rate limiting is applied to all API endpoints to prevent abuse:

- **General API:** 100 requests per minute per IP
- **Authentication:** 5 attempts per 15 minutes
- **File Uploads:** 10 uploads per minute
- **AI Services:** 10 requests per minute

**Implementation:** `src/middleware/rateLimit.middleware.ts`

### Request Size Limits

- **JSON Requests:** Maximum 10MB
- **File Uploads:** Handled separately with specific limits

### CSRF Protection

Cross-Site Request Forgery protection using Double Submit Cookie pattern:

1. Server generates CSRF token on authenticated requests
2. Token stored in httpOnly cookie and sent in response header
3. Client must include token in `X-CSRF-Token` header for state-changing operations
4. Server validates token matches cookie value

**Implementation:** `src/middleware/security.middleware.ts`

**Usage:**
```typescript
// Client-side (example)
const csrfToken = response.headers['x-csrf-token'];
axios.post('/api/projects', data, {
  headers: { 'X-CSRF-Token': csrfToken }
});
```

### Content Security Policy

CSP headers prevent XSS and injection attacks:

```
default-src 'self'
script-src 'self' 'unsafe-inline' 'unsafe-eval'
style-src 'self' 'unsafe-inline'
img-src 'self' data: https: blob:
connect-src 'self' https://api.openai.com https://*.amazonaws.com
```

### Additional Security Headers

- **X-Frame-Options:** DENY (prevent clickjacking)
- **X-Content-Type-Options:** nosniff (prevent MIME sniffing)
- **X-XSS-Protection:** 1; mode=block
- **Referrer-Policy:** strict-origin-when-cross-origin
- **Strict-Transport-Security:** max-age=31536000 (HTTPS only, production)

### CORS Configuration

CORS is configured with a whitelist of allowed origins:

**Development:**
- http://localhost:5173 (Vite dev server)
- http://localhost:3000
- http://localhost:4173 (Vite preview)

**Production:**
- Configured via `ALLOWED_ORIGINS` environment variable

**Implementation:** `src/config/cors.config.ts`

### Input Sanitization

All user input is sanitized to prevent XSS:
- Remove `<` and `>` characters
- Strip `javascript:` protocol
- Remove event handlers (`onclick=`, etc.)

**Implementation:** `src/middleware/security.middleware.ts`

## S3 Security

### Presigned URLs

All S3 access uses presigned URLs with short expiration times:

- **Upload URLs:** 15 minutes (enforced maximum)
- **Download URLs:** 15 minutes for private assets

**Implementation:** `src/utils/s3.util.ts`

```typescript
// Enforces 15-minute maximum
getPresignedUploadUrl({ key, expiresIn: 900 })
```

### Bucket Policies

Two types of buckets with different policies:

**Private Bucket (scrapbook-assets):**
- Deny all public access
- Only authenticated AWS account can access
- Used for user-uploaded assets

**Public Bucket (scrapbook-public):**
- Allow public read access
- Used for shared project exports
- Still requires authentication to upload

**Configuration Script:** `scripts/configure-s3-security.ts`

```bash
npm run configure-s3
```

### S3 Versioning

Versioning is enabled on all buckets for asset recovery:
- Protects against accidental deletion
- Allows rollback to previous versions
- Automatic cleanup of old versions after 30 days

### Server-Side Encryption

All objects are encrypted at rest using AES-256:
- Enabled by default on bucket level
- Applied to all new uploads
- Uses AWS-managed keys

### Lifecycle Rules

Automatic cleanup policies:
- Delete old versions after 30 days
- Abort incomplete multipart uploads after 7 days

### Public Access Block

Private buckets have all public access blocked:
- BlockPublicAcls: true
- IgnorePublicAcls: true
- BlockPublicPolicy: true
- RestrictPublicBuckets: true

## Authentication & Authorization

### JWT Tokens

- **Access Token:** 24-hour expiration
- **Refresh Token:** 7-day expiration
- Tokens include user ID and role

### Password Security

- Passwords hashed using bcrypt (10 rounds)
- Minimum password requirements enforced
- No password stored in plain text

### Session Management

- JWT tokens stored in httpOnly cookies (optional)
- Token refresh mechanism for seamless UX
- Automatic logout on token expiration

## Security Best Practices

### Environment Variables

Never commit sensitive data to version control:

```bash
# Required environment variables
JWT_SECRET=<strong-random-string>
JWT_REFRESH_SECRET=<different-strong-random-string>
AWS_ACCESS_KEY_ID=<aws-key>
AWS_SECRET_ACCESS_KEY=<aws-secret>
OPENAI_API_KEY=<openai-key>
```

### HTTPS in Production

Always use HTTPS in production:
- Strict-Transport-Security header enabled
- Secure cookies (secure flag)
- TLS 1.3 recommended

### Database Security

- Use connection pooling
- Parameterized queries (prevent SQL injection)
- Encrypt sensitive data at rest
- Regular backups

### Monitoring & Logging

- Log all authentication attempts
- Monitor rate limit violations
- Track failed CSRF validations
- Alert on suspicious patterns

### Regular Updates

- Keep dependencies updated
- Monitor security advisories
- Run `npm audit` regularly
- Apply security patches promptly

## Security Checklist

Before deploying to production:

- [ ] Change all default secrets and keys
- [ ] Configure ALLOWED_ORIGINS for production domain
- [ ] Enable HTTPS and HSTS
- [ ] Run S3 security configuration script
- [ ] Verify bucket policies are correct
- [ ] Test CSRF protection
- [ ] Verify rate limiting works
- [ ] Test file upload validation
- [ ] Review and update CSP headers
- [ ] Enable production logging
- [ ] Set up monitoring and alerts
- [ ] Perform security audit
- [ ] Test with OWASP ZAP or similar tools

## Reporting Security Issues

If you discover a security vulnerability, please email security@example.com instead of using the issue tracker.

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [AWS S3 Security Best Practices](https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
