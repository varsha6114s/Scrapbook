# Backend - AI Scrapbook Builder

Backend API server for the AI-Powered Scrapbook Builder application.

## Tech Stack

- **Runtime**: Node.js 20.x with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL 15.x
- **Cache**: Redis 7.x
- **Storage**: AWS S3
- **Authentication**: JWT

## Prerequisites

- Node.js 20.x or higher
- Docker and Docker Compose (for local development)
- AWS account with S3 access (for production)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/scrapbook_db
DB_HOST=localhost
DB_PORT=5432
DB_NAME=scrapbook_db
DB_USER=postgres
DB_PASSWORD=postgres

# Redis
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=scrapbook-assets
S3_PUBLIC_BUCKET=scrapbook-public
```

### 3. Start Infrastructure Services

Start PostgreSQL and Redis using Docker Compose:

```bash
# From the project root directory
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Redis on port 6379

### 4. Run Database Migrations

```bash
npm run migrate
```

This will:
- Create all database tables
- Set up indexes and constraints
- Seed sample data for development

To reset the database and run migrations from scratch:

```bash
npm run migrate:reset
```

### 5. Configure S3 CORS (Production)

For production, configure CORS on your S3 bucket:

```bash
aws s3api put-bucket-cors --bucket YOUR_BUCKET_NAME --cors-configuration '{
  "CORSRules": [
    {
      "AllowedHeaders": ["*"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
      "AllowedOrigins": ["https://yourdomain.com"],
      "ExposeHeaders": ["ETag", "x-amz-request-id"],
      "MaxAgeSeconds": 3600
    }
  ]
}'
```

See `src/config/cors.config.ts` for more details.

## Development

### Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3001` with hot-reload enabled.

### Available Scripts

- `npm run dev` - Start development server with hot-reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run migrate` - Run database migrations
- `npm run migrate:reset` - Reset database and run migrations
- `npm run lint` - Lint code with ESLint
- `npm run format` - Format code with Prettier

## API Endpoints

### Health Checks

- `GET /health` - Overall system health
- `GET /health/db` - Database health and info
- `GET /health/redis` - Redis health and stats
- `GET /health/s3` - S3 connectivity status

### Example Response

```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "services": {
    "database": "connected",
    "redis": "connected",
    "s3": "connected"
  }
}
```

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.config.ts
│   │   ├── redis.config.ts
│   │   ├── aws.config.ts
│   │   └── cors.config.ts
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Express middleware
│   ├── models/          # Data models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   │   └── cache.service.ts
│   ├── utils/           # Utility functions
│   │   ├── migrate.ts
│   │   └── s3.util.ts
│   └── index.ts         # Application entry point
├── migrations/          # Database migrations
│   ├── 001_initial_schema.sql
│   └── 002_seed_data.sql
├── .env.example         # Environment variables template
├── package.json
└── tsconfig.json
```

## Database Schema

The application uses the following tables:

- **users** - User accounts
- **projects** - Scrapbook projects with full JSON data
- **assets** - Media file metadata
- **versions** - Project version history
- **shares** - Shareable project links
- **ai_generations** - AI feature usage tracking

See `migrations/001_initial_schema.sql` for the complete schema.

## Infrastructure Services

### PostgreSQL

- **Connection Pool**: Max 20 connections
- **Idle Timeout**: 30 seconds
- **Connection Timeout**: 2 seconds

### Redis

- **Reconnection**: Exponential backoff (max 10 attempts)
- **Persistence**: AOF (Append Only File) enabled

### AWS S3

- **Presigned URLs**: 15-minute expiration for uploads
- **Multipart Upload**: Supported for large files (>100MB)
- **Buckets**: Separate buckets for private and public assets

## Error Handling

All errors are logged and returned with appropriate HTTP status codes:

- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error
- `503` - Service Unavailable (infrastructure issues)

## Security

- JWT authentication for all protected endpoints
- Rate limiting (100 requests/minute per user)
- File upload validation (type, size, malicious content)
- SQL injection prevention (parameterized queries)
- XSS protection (input sanitization)
- CORS configuration
- Helmet.js security headers

## Monitoring

Health check endpoints provide real-time status:

```bash
# Check overall health
curl http://localhost:3001/health

# Check database
curl http://localhost:3001/health/db

# Check Redis
curl http://localhost:3001/health/redis

# Check S3
curl http://localhost:3001/health/s3
```

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# View PostgreSQL logs
docker logs scrapbook-postgres

# Test connection manually
psql -h localhost -U postgres -d scrapbook_db
```

### Redis Connection Issues

```bash
# Check if Redis is running
docker ps | grep redis

# View Redis logs
docker logs scrapbook-redis

# Test connection manually
redis-cli ping
```

### S3 Connection Issues

- Verify AWS credentials in `.env`
- Check bucket exists and is accessible
- Verify IAM permissions for S3 operations
- Check bucket region matches `AWS_REGION`

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong JWT secrets
3. Configure production database (RDS)
4. Configure production Redis (ElastiCache)
5. Set up S3 buckets with proper CORS
6. Enable HTTPS/TLS
7. Set up monitoring and logging
8. Configure rate limiting
9. Enable database backups
10. Set up CI/CD pipeline

## License

MIT
