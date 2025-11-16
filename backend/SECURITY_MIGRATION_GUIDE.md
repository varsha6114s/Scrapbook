# Security Migration Guide

Guide for migrating existing deployments to include the new security features.

## Overview

This guide helps you upgrade an existing AI Scrapbook Builder deployment to include the comprehensive security measures implemented in Task 25.

## Prerequisites

- Existing deployment running
- Access to AWS console or CLI
- Database backup completed
- Downtime window scheduled (recommended: 15-30 minutes)

## Migration Steps

### Step 1: Update Dependencies

```bash
cd backend
npm install cookie-parser
npm install --save-dev @types/cookie-parser
```

### Step 2: Update Environment Variables

Add the following to your `.env` file:

```bash
# CORS Configuration
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,https://yourdomain.com
FRONTEND_URL=https://yourdomain.com

# API Keys (optional, for external integrations)
API_KEYS=

# AWS Account ID (for S3 bucket policies)
AWS_ACCOUNT_ID=your-aws-account-id
```

**Important:** Replace `https://yourdomain.com` with your actual production domain.

### Step 3: Update Frontend Code

The frontend needs to handle CSRF tokens. Update your API client:

```typescript
// src/services/api.ts

import axios from 'axios';

const api = axios.create({
  baseURL: process.env.VITE_API_URL,
  withCredentials: true, // Important for CSRF cookies
});

// Store CSRF token from responses
api.interceptors.response.use((response) => {
  const csrfToken = response.headers['x-csrf-token'];
  if (csrfToken) {
    localStorage.setItem('csrf-token', csrfToken);
  }
  return response;
});

// Add CSRF token to requests
api.interceptors.request.use((config) => {
  const csrfToken = localStorage.getItem('csrf-token');
  if (csrfToken && config.method !== 'get') {
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

export default api;
```

### Step 4: Configure S3 Security

Run the S3 security configuration script:

```bash
cd backend
npm run configure-s3
```

This will:
- Enable versioning on both buckets
- Apply bucket policies
- Enable encryption
- Block public access (private bucket)
- Configure lifecycle rules

**Verify the configuration:**

```bash
# Check versioning
aws s3api get-bucket-versioning --bucket scrapbook-assets

# Check encryption
aws s3api get-bucket-encryption --bucket scrapbook-assets

# Check public access block
aws s3api get-public-access-block --bucket scrapbook-assets
```

### Step 5: Update S3 CORS Configuration

Update your S3 bucket CORS configuration to match the new settings:

```bash
# Create a file: cors-config.json
{
  "CORSRules": [
    {
      "AllowedHeaders": ["*"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
      "AllowedOrigins": [
        "http://localhost:5173",
        "http://localhost:3000",
        "https://yourdomain.com"
      ],
      "ExposeHeaders": ["ETag", "x-amz-request-id"],
      "MaxAgeSeconds": 3600
    }
  ]
}

# Apply to bucket
aws s3api put-bucket-cors --bucket scrapbook-assets --cors-configuration file://cors-config.json
aws s3api put-bucket-cors --bucket scrapbook-public --cors-configuration file://cors-config.json
```

### Step 6: Deploy Backend Updates

```bash
cd backend
npm run build
pm2 restart scrapbook-backend
# or
systemctl restart scrapbook-backend
```

### Step 7: Deploy Frontend Updates

```bash
cd frontend
npm run build
# Deploy build to your hosting service
```

### Step 8: Verify Security Features

#### Test CSRF Protection

```bash
# Get CSRF token
TOKEN=$(curl -s http://localhost:3001/api/projects \
  -H "Authorization: Bearer YOUR_JWT" \
  -c cookies.txt \
  -D - | grep -i x-csrf-token | cut -d' ' -f2)

# Test with token (should succeed)
curl -X POST http://localhost:3001/api/projects \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "X-CSRF-Token: $TOKEN" \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Project"}'
```

#### Test Rate Limiting

```bash
# Should see rate limit after 100 requests
for i in {1..101}; do
  curl -s http://localhost:3001/api/projects | grep -q "Too many requests" && echo "Rate limited at request $i" && break
done
```

#### Test File Upload Security

```bash
# Valid upload (should succeed)
curl -X POST http://localhost:3001/api/assets/upload \
  -H "Authorization: Bearer YOUR_JWT" \
  -F "files=@test-image.jpg"

# Invalid file type (should fail)
echo "fake content" > fake.exe
curl -X POST http://localhost:3001/api/assets/upload \
  -H "Authorization: Bearer YOUR_JWT" \
  -F "files=@fake.exe"
```

#### Test S3 Presigned URLs

```bash
# Should expire after 15 minutes
curl -X POST http://localhost:3001/api/assets/presigned-url \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{"filename":"test.jpg","content_type":"image/jpeg"}'
```

### Step 9: Monitor for Issues

After deployment, monitor for:

1. **CSRF Token Issues**
   - Check browser console for CSRF errors
   - Verify cookies are being set
   - Ensure frontend includes token in requests

2. **CORS Issues**
   - Check for "Not allowed by CORS" errors
   - Verify `ALLOWED_ORIGINS` includes all necessary domains
   - Check protocol (http vs https) matches

3. **Rate Limiting**
   - Monitor for legitimate users being rate limited
   - Adjust limits if necessary
   - Check if behind load balancer (trust proxy setting)

4. **S3 Access**
   - Verify uploads still work
   - Check presigned URLs are generated correctly
   - Ensure downloads work for authenticated users

## Rollback Plan

If issues occur, you can rollback:

### Quick Rollback (Disable Security Features)

1. **Disable CSRF Protection:**
   ```typescript
   // In src/index.ts, comment out:
   // app.use('/api', setCsrfToken);
   // app.use('/api', verifyCsrfToken);
   ```

2. **Revert CORS to Open:**
   ```typescript
   // In src/index.ts, replace:
   app.use(cors(corsOptions));
   // with:
   app.use(cors());
   ```

3. **Redeploy:**
   ```bash
   npm run build
   pm2 restart scrapbook-backend
   ```

### Full Rollback

1. Restore previous code version from git
2. Restore previous environment variables
3. Redeploy backend and frontend
4. S3 security settings can remain (they don't break functionality)

## Breaking Changes

### For API Clients

1. **CSRF Tokens Required**
   - All POST/PUT/DELETE/PATCH requests need `X-CSRF-Token` header
   - Token obtained from `X-CSRF-Token` response header
   - Token stored in httpOnly cookie

2. **CORS Restrictions**
   - Only whitelisted origins allowed
   - Must configure `ALLOWED_ORIGINS` environment variable

3. **Presigned URL Expiration**
   - Upload URLs now expire after 15 minutes (was 1 hour)
   - Download URLs expire after 15 minutes (was 1 hour)
   - Clients should request new URLs if expired

### For Frontend

1. **API Client Updates**
   - Must handle CSRF tokens
   - Must enable `withCredentials: true` for cookies
   - Must include token in request headers

2. **Error Handling**
   - Handle 403 CSRF errors (refresh token)
   - Handle 429 rate limit errors (retry with backoff)
   - Handle 413 request too large errors

## Gradual Migration (Optional)

If you want to migrate gradually:

### Phase 1: Non-Breaking Changes
1. Deploy S3 security configuration
2. Add security headers
3. Enable input sanitization
4. Deploy and monitor

### Phase 2: CORS Whitelist
1. Add `ALLOWED_ORIGINS` to environment
2. Update CORS configuration
3. Deploy and monitor
4. Verify all origins work

### Phase 3: CSRF Protection
1. Update frontend to handle tokens
2. Deploy frontend
3. Enable CSRF middleware
4. Deploy backend
5. Monitor for issues

## Post-Migration Checklist

- [ ] All environment variables configured
- [ ] S3 security script executed successfully
- [ ] Backend deployed and running
- [ ] Frontend deployed and running
- [ ] CSRF protection working
- [ ] CORS whitelist working
- [ ] Rate limiting working
- [ ] File upload validation working
- [ ] S3 presigned URLs working
- [ ] No errors in logs
- [ ] Monitoring alerts configured
- [ ] Documentation updated
- [ ] Team notified of changes

## Common Issues and Solutions

### Issue: "CSRF token missing"

**Cause:** Frontend not sending CSRF token

**Solution:**
1. Check frontend API client includes token in headers
2. Verify token is being stored from response
3. Ensure cookies are enabled

### Issue: "Not allowed by CORS"

**Cause:** Origin not in whitelist

**Solution:**
1. Add origin to `ALLOWED_ORIGINS` in `.env`
2. Restart backend server
3. Clear browser cache

### Issue: "Too many requests"

**Cause:** Rate limit exceeded

**Solution:**
1. Check if legitimate traffic
2. Adjust rate limits in `rateLimit.middleware.ts`
3. Ensure `trust proxy` is set if behind load balancer

### Issue: S3 "Access Denied"

**Cause:** Bucket policy too restrictive

**Solution:**
1. Check AWS credentials are correct
2. Verify bucket policy allows your account
3. Run `npm run configure-s3` again

### Issue: Presigned URLs expired

**Cause:** 15-minute expiration

**Solution:**
1. Request new presigned URL
2. Implement URL refresh logic in frontend
3. Cache URLs for shorter periods

## Support

For issues during migration:

1. Check logs: `pm2 logs scrapbook-backend`
2. Review `SECURITY.md` for detailed documentation
3. Check `SECURITY_QUICK_REFERENCE.md` for common patterns
4. Open an issue on GitHub with migration details

## Additional Resources

- Full Security Documentation: `SECURITY.md`
- Quick Reference: `SECURITY_QUICK_REFERENCE.md`
- Implementation Summary: `TASK_25_IMPLEMENTATION_SUMMARY.md`
- OWASP Security Guide: https://owasp.org/www-project-top-ten/
