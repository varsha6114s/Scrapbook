import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

/**
 * CSRF Token Management
 * Implements Double Submit Cookie pattern for CSRF protection
 */

// Store for CSRF tokens (in production, use Redis)
const csrfTokens = new Map<string, { token: string; expires: number }>();

/**
 * Generate CSRF token
 */
export const generateCsrfToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Middleware to generate and set CSRF token
 * Should be applied to routes that render forms or return tokens
 */
export const setCsrfToken = (req: Request, res: Response, next: NextFunction): void => {
  const token = generateCsrfToken();
  const sessionId = req.user?.userId || req.ip || 'anonymous';
  
  // Store token with 1 hour expiration
  csrfTokens.set(sessionId, {
    token,
    expires: Date.now() + 3600000, // 1 hour
  });
  
  // Set token in cookie (httpOnly for security)
  res.cookie('csrf-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 3600000, // 1 hour
  });
  
  // Also send in response header for client to read
  res.setHeader('X-CSRF-Token', token);
  
  next();
};

/**
 * Middleware to verify CSRF token
 * Should be applied to all state-changing operations (POST, PUT, DELETE, PATCH)
 */
export const verifyCsrfToken = (req: Request, res: Response, next: NextFunction): void => {
  // Skip CSRF check for GET, HEAD, OPTIONS
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }
  
  const sessionId = req.user?.userId || req.ip || 'anonymous';
  const tokenFromHeader = req.headers['x-csrf-token'] as string;
  const tokenFromCookie = req.cookies['csrf-token'];
  
  // Check if token exists
  if (!tokenFromHeader || !tokenFromCookie) {
    res.status(403).json({
      error: 'CSRF token missing',
      message: 'CSRF protection requires token in header and cookie',
    });
    return;
  }
  
  // Verify tokens match
  if (tokenFromHeader !== tokenFromCookie) {
    res.status(403).json({
      error: 'CSRF token mismatch',
      message: 'CSRF tokens do not match',
    });
    return;
  }
  
  // Verify token is valid and not expired
  const storedToken = csrfTokens.get(sessionId);
  if (!storedToken || storedToken.token !== tokenFromHeader) {
    res.status(403).json({
      error: 'Invalid CSRF token',
      message: 'CSRF token is invalid or expired',
    });
    return;
  }
  
  if (storedToken.expires < Date.now()) {
    csrfTokens.delete(sessionId);
    res.status(403).json({
      error: 'CSRF token expired',
      message: 'CSRF token has expired, please refresh',
    });
    return;
  }
  
  next();
};

/**
 * Clean up expired CSRF tokens
 * Should be called periodically
 */
export const cleanupExpiredTokens = (): void => {
  const now = Date.now();
  for (const [sessionId, data] of csrfTokens.entries()) {
    if (data.expires < now) {
      csrfTokens.delete(sessionId);
    }
  }
};

// Run cleanup every 10 minutes
setInterval(cleanupExpiredTokens, 600000);

/**
 * Request size limit middleware
 * Limits the size of request bodies to prevent DoS attacks
 */
export const requestSizeLimit = (maxSize: number = 10 * 1024 * 1024) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const contentLength = req.headers['content-length'];
    
    if (contentLength && parseInt(contentLength, 10) > maxSize) {
      res.status(413).json({
        error: 'Request too large',
        message: `Request body exceeds maximum size of ${maxSize} bytes`,
        maxSize,
      });
      return;
    }
    
    next();
  };
};

/**
 * Content Security Policy middleware
 * Sets CSP headers to prevent XSS and other injection attacks
 */
export const contentSecurityPolicy = (_req: Request, res: Response, next: NextFunction): void => {
  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Allow inline scripts for React
    "style-src 'self' 'unsafe-inline'", // Allow inline styles for Tailwind
    "img-src 'self' data: https: blob:", // Allow images from S3 and data URLs
    "font-src 'self' data:",
    "connect-src 'self' https://api.openai.com https://*.amazonaws.com", // Allow API calls
    "media-src 'self' https: blob:",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  
  res.setHeader('Content-Security-Policy', cspDirectives);
  next();
};

/**
 * Additional security headers
 */
export const securityHeaders = (_req: Request, res: Response, next: NextFunction): void => {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Permissions policy (formerly Feature Policy)
  res.setHeader(
    'Permissions-Policy',
    'geolocation=(), microphone=(), camera=(), payment=()'
  );
  
  // Strict Transport Security (HTTPS only)
  if (process.env.NODE_ENV === 'production') {
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    );
  }
  
  next();
};

/**
 * Input sanitization middleware
 * Sanitizes user input to prevent XSS attacks
 */
export const sanitizeInput = (req: Request, _res: Response, next: NextFunction): void => {
  // Sanitize query parameters
  if (req.query) {
    for (const key in req.query) {
      if (typeof req.query[key] === 'string') {
        req.query[key] = sanitizeString(req.query[key] as string);
      }
    }
  }
  
  // Sanitize body parameters (except for file uploads)
  if (req.body && !req.is('multipart/form-data')) {
    sanitizeObject(req.body);
  }
  
  next();
};

/**
 * Sanitize a string to prevent XSS
 */
const sanitizeString = (str: string): string => {
  return str
    .replace(/[<>]/g, '') // Remove < and >
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
};

/**
 * Recursively sanitize an object
 */
const sanitizeObject = (obj: any): void => {
  for (const key in obj) {
    if (typeof obj[key] === 'string') {
      obj[key] = sanitizeString(obj[key]);
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      sanitizeObject(obj[key]);
    }
  }
};

/**
 * IP whitelist middleware
 * Restricts access to specific IP addresses (for admin routes)
 */
export const ipWhitelist = (allowedIps: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = req.ip || req.connection.remoteAddress || '';
    
    if (!allowedIps.includes(clientIp)) {
      res.status(403).json({
        error: 'Access denied',
        message: 'Your IP address is not authorized to access this resource',
      });
      return;
    }
    
    next();
  };
};

/**
 * API key validation middleware
 * Validates API keys for external integrations
 */
export const validateApiKey = (req: Request, res: Response, next: NextFunction): void => {
  const apiKey = req.headers['x-api-key'] as string;
  const validApiKeys = process.env.API_KEYS?.split(',') || [];
  
  if (!apiKey || !validApiKeys.includes(apiKey)) {
    res.status(401).json({
      error: 'Invalid API key',
      message: 'A valid API key is required to access this resource',
    });
    return;
  }
  
  next();
};
