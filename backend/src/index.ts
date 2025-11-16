import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { testConnection, query, closePool } from './config/database.config.js';
import pool from './config/database.config.js';
import { connectRedis, testRedisConnection, closeRedis } from './config/redis.config.js';
import { cacheService } from './services/cache.service.js';
import { testS3Connection } from './config/aws.config.js';
import { corsOptions } from './config/cors.config.js';
import { createAuthRoutes } from './routes/auth.routes.js';
import { createProjectRoutes } from './routes/project.routes.js';
import assetRoutes from './routes/asset.routes.js';
import aiRoutes from './routes/ai.routes.js';
import { createExportRoutes } from './routes/export.routes.js';
import { createShareRoutes } from './routes/share.routes.js';
import { apiLimiter } from './middleware/rateLimit.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { etagMiddleware, cacheControlMiddleware } from './middleware/etag.middleware.js';
import {
  requestSizeLimit,
  contentSecurityPolicy,
  securityHeaders,
  sanitizeInput,
  setCsrfToken,
  verifyCsrfToken,
} from './middleware/security.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy (required for rate limiting and IP detection behind reverse proxy)
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet({
  contentSecurityPolicy: false, // We'll use our custom CSP
  crossOriginEmbedderPolicy: false, // Allow embedding for shared views
}));
app.use(securityHeaders);
app.use(contentSecurityPolicy);

// CORS with whitelist
app.use(cors(corsOptions));

// Cookie parser (required for CSRF tokens)
app.use(cookieParser());

// Request size limits (10MB for JSON, handled separately for file uploads)
app.use(requestSizeLimit(10 * 1024 * 1024));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Input sanitization
app.use(sanitizeInput);

// Apply ETag middleware for response caching
app.use(etagMiddleware);

// Apply rate limiting to all API routes
app.use('/api', apiLimiter);

// Apply cache control headers (5 minutes default)
app.use('/api', cacheControlMiddleware(300));

// CSRF token generation for authenticated routes
app.use('/api', setCsrfToken);

// CSRF protection for state-changing operations
// Applied to all API routes except public share views
app.use('/api', (req, res, next) => {
  // Skip CSRF for public share endpoints (GET only)
  if (req.path.startsWith('/share/') && req.method === 'GET') {
    next();
    return;
  }
  verifyCsrfToken(req, res, next);
});

// Health check endpoint
app.get('/health', async (_req, res) => {
  try {
    // Check database connectivity
    const dbHealthy = await testConnection();
    
    // Check Redis connectivity
    const redisHealthy = await testRedisConnection();
    
    // Check S3 connectivity
    const s3Healthy = await testS3Connection();
    
    const allHealthy = dbHealthy && redisHealthy && s3Healthy;
    
    res.json({
      status: allHealthy ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      services: {
        database: dbHealthy ? 'connected' : 'disconnected',
        redis: redisHealthy ? 'connected' : 'disconnected',
        s3: s3Healthy ? 'connected' : 'disconnected',
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
    });
  }
});

// Database health check endpoint
app.get('/health/db', async (_req, res) => {
  try {
    const result = await query('SELECT NOW() as current_time, version() as db_version');
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: {
        connected: true,
        currentTime: result.rows[0].current_time,
        version: result.rows[0].db_version,
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      database: {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    });
  }
});

// Redis health check endpoint
app.get('/health/redis', async (_req, res) => {
  try {
    const healthy = await testRedisConnection();
    const stats = await cacheService.getStats();
    
    res.json({
      status: healthy ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      redis: {
        connected: healthy,
        dbSize: stats?.dbSize || 0,
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      redis: {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    });
  }
});

// S3 health check endpoint
app.get('/health/s3', async (_req, res) => {
  try {
    const healthy = await testS3Connection();
    
    res.json({
      status: healthy ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      s3: {
        connected: healthy,
        region: process.env.AWS_REGION || 'us-east-1',
        bucket: process.env.S3_BUCKET_NAME || 'scrapbook-assets',
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      s3: {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    });
  }
});

// API Routes
app.use('/api/auth', createAuthRoutes(pool));
app.use('/api/projects', createProjectRoutes(pool));
app.use('/api/assets', assetRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/export', createExportRoutes(pool));
app.use('/api/share', createShareRoutes(pool));

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Graceful shutdown
const gracefulShutdown = async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await closeRedis();
  await closePool();
  process.exit(0);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
const startServer = async () => {
  try {
    // Test database connection on startup
    await testConnection();
    
    // Connect to Redis
    await connectRedis();
    
    app.listen(PORT, () => {
      console.log(`🚀 Backend server running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
