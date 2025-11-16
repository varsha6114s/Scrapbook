/**
 * ETag Middleware for API Response Caching
 * 
 * Generates ETags for API responses to enable client-side caching
 * Returns 304 Not Modified when content hasn't changed
 */

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

/**
 * Generate ETag from response body
 */
function generateETag(body: any): string {
  const content = typeof body === 'string' ? body : JSON.stringify(body);
  return `"${crypto.createHash('md5').update(content).digest('hex')}"`;
}

/**
 * ETag middleware
 * Adds ETag header to responses and handles If-None-Match requests
 */
export function etagMiddleware(req: Request, res: Response, next: NextFunction) {
  // Only apply to GET requests
  if (req.method !== 'GET') {
    return next();
  }

  // Store original send function
  const originalSend = res.send;

  // Override send function
  res.send = function (body: any): Response {
    // Generate ETag
    const etag = generateETag(body);

    // Set ETag header
    res.setHeader('ETag', etag);

    // Check if client has matching ETag
    const clientETag = req.headers['if-none-match'];

    if (clientETag === etag) {
      // Content hasn't changed, return 304
      res.status(304);
      return originalSend.call(this, '');
    }

    // Content has changed or no ETag from client, return full response
    return originalSend.call(this, body);
  };

  next();
}

/**
 * Cache-Control middleware
 * Sets appropriate cache headers based on route
 */
export function cacheControlMiddleware(maxAge: number = 300) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'GET') {
      // Set Cache-Control header
      res.setHeader('Cache-Control', `public, max-age=${maxAge}`);
    } else {
      // No caching for non-GET requests
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  };
}

/**
 * No-cache middleware for sensitive routes
 */
export function noCacheMiddleware(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
}
