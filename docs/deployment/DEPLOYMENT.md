# Deployment Guide

This guide covers deploying the AI-Powered Scrapbook Builder to production environments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Docker Deployment](#docker-deployment)
- [AWS Deployment](#aws-deployment)
- [Database Setup](#database-setup)
- [SSL/TLS Configuration](#ssltls-configuration)
- [Monitoring and Logging](#monitoring-and-logging)
- [Backup and Recovery](#backup-and-recovery)
- [Scaling](#scaling)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before deploying to production, ensure you have:

- **Domain name** configured with DNS
- **SSL certificate** (Let's Encrypt recommended)
- **AWS account** with appropriate permissions
- **PostgreSQL database** (RDS or self-hosted)
- **Redis instance** (ElastiCache or self-hosted)
- **S3 bucket** for asset storage
- **OpenAI API key** for AI features
- **Docker** and **Docker Compose** installed (for Docker deployment)

---

## Environment Setup

### Production Environment Variables

#### Backend (.env)

```env
# Server Configuration
PORT=3001
NODE_ENV=production

# Database Configuration
DATABASE_URL=postgresql://username:password@db-host:5432/scrapbook_prod
DB_HOST=your-rds-endpoint.amazonaws.com
DB_PORT=5432
DB_NAME=scrapbook_prod
DB_USER=scrapbook_user
DB_PASSWORD=<strong-password>

# Redis Configuration
REDIS_URL=redis://your-elasticache-endpoint:6379
REDIS_HOST=your-elasticache-endpoint.amazonaws.com
REDIS_PORT=6379

# JWT Configuration (Generate secure random strings)
JWT_SECRET=<generate-with-openssl-rand-base64-32>
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=<generate-with-openssl-rand-base64-32>
JWT_REFRESH_EXPIRES_IN=7d

# AWS S3 Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>
S3_BUCKET_NAME=scrapbook-assets-prod
S3_PUBLIC_BUCKET=scrapbook-public-prod

# OpenAI Configuration
OPENAI_API_KEY=<your-openai-api-key>

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload Limits
MAX_IMAGE_SIZE=26214400
MAX_VIDEO_SIZE=104857600

# CORS Configuration
ALLOWED_ORIGINS=https://scrapbook-builder.com,https://www.scrapbook-builder.com
FRONTEND_URL=https://scrapbook-builder.com

# Security
HELMET_ENABLED=true
TRUST_PROXY=true
```

#### Frontend (.env.production)

```env
# API Configuration
VITE_API_URL=https://api.scrapbook-builder.com
VITE_API_TIMEOUT=30000

# Feature Flags
VITE_ENABLE_AI_FEATURES=true
VITE_ENABLE_EXPORT=true

# Environment
VITE_ENV=production
```

### Generate Secure Secrets

```bash
# Generate JWT secrets
openssl rand -base64 32

# Generate API keys
openssl rand -hex 32
```

---

## Docker Deployment

### 1. Build Docker Images

```bash
# Build frontend image
docker build -t scrapbook-frontend:latest -f frontend/Dockerfile ./frontend

# Build backend image
docker build -t scrapbook-backend:latest -f backend/Dockerfile ./backend
```

### 2. Push to Container Registry

```bash
# Tag images
docker tag scrapbook-frontend:latest your-registry/scrapbook-frontend:latest
docker tag scrapbook-backend:latest your-registry/scrapbook-backend:latest

# Push to registry
docker push your-registry/scrapbook-frontend:latest
docker push your-registry/scrapbook-backend:latest
```

### 3. Deploy with Docker Compose

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  frontend:
    image: your-registry/scrapbook-frontend:latest
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - backend
    restart: unless-stopped

  backend:
    image: your-registry/scrapbook-backend:latest
    ports:
      - "3001:3001"
    env_file:
      - ./backend/.env.production
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: scrapbook_prod
      POSTGRES_USER: scrapbook_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

Deploy:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

## AWS Deployment

### Architecture Overview

```
┌─────────────────┐
│   Route 53      │  DNS Management
└────────┬────────┘
         │
┌────────▼────────┐
│  CloudFront     │  CDN + SSL
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼──┐  ┌──▼───┐
│  S3  │  │  ALB │  Application Load Balancer
└──────┘  └──┬───┘
             │
        ┌────┴────┐
        │         │
    ┌───▼──┐  ┌──▼───┐
    │ ECS  │  │ ECS  │  Container Service
    └───┬──┘  └──┬───┘
        │        │
        └────┬───┘
             │
    ┌────────▼────────┐
    │   RDS (Postgres)│
    └─────────────────┘
    
    ┌─────────────────┐
    │  ElastiCache    │  Redis
    └─────────────────┘
    
    ┌─────────────────┐
    │   S3 Bucket     │  Assets
    └─────────────────┘
```

### 1. Set Up VPC and Security Groups

```bash
# Create VPC
aws ec2 create-vpc --cidr-block 10.0.0.0/16

# Create subnets (public and private)
aws ec2 create-subnet --vpc-id vpc-xxx --cidr-block 10.0.1.0/24
aws ec2 create-subnet --vpc-id vpc-xxx --cidr-block 10.0.2.0/24

# Create security groups
aws ec2 create-security-group --group-name scrapbook-web --description "Web tier"
aws ec2 create-security-group --group-name scrapbook-app --description "App tier"
aws ec2 create-security-group --group-name scrapbook-db --description "Database tier"
```

### 2. Set Up RDS (PostgreSQL)

```bash
# Create RDS instance
aws rds create-db-instance \
  --db-instance-identifier scrapbook-prod-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.3 \
  --master-username scrapbook_admin \
  --master-user-password <strong-password> \
  --allocated-storage 100 \
  --storage-type gp3 \
  --vpc-security-group-ids sg-xxx \
  --db-subnet-group-name scrapbook-db-subnet \
  --backup-retention-period 7 \
  --preferred-backup-window "03:00-04:00" \
  --multi-az \
  --storage-encrypted
```

### 3. Set Up ElastiCache (Redis)

```bash
# Create Redis cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id scrapbook-prod-redis \
  --cache-node-type cache.t3.medium \
  --engine redis \
  --engine-version 7.0 \
  --num-cache-nodes 1 \
  --cache-subnet-group-name scrapbook-cache-subnet \
  --security-group-ids sg-xxx
```

### 4. Set Up S3 Buckets

```bash
# Create assets bucket
aws s3 mb s3://scrapbook-assets-prod

# Configure bucket policy
aws s3api put-bucket-policy \
  --bucket scrapbook-assets-prod \
  --policy file://s3-bucket-policy.json

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket scrapbook-assets-prod \
  --versioning-configuration Status=Enabled

# Configure CORS
aws s3api put-bucket-cors \
  --bucket scrapbook-assets-prod \
  --cors-configuration file://s3-cors.json
```

### 5. Set Up ECS Cluster

```bash
# Create ECS cluster
aws ecs create-cluster --cluster-name scrapbook-prod

# Create task definitions
aws ecs register-task-definition --cli-input-json file://backend-task-def.json
aws ecs register-task-definition --cli-input-json file://frontend-task-def.json

# Create services
aws ecs create-service \
  --cluster scrapbook-prod \
  --service-name scrapbook-backend \
  --task-definition scrapbook-backend:1 \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx],securityGroups=[sg-xxx]}"
```

### 6. Set Up Application Load Balancer

```bash
# Create ALB
aws elbv2 create-load-balancer \
  --name scrapbook-alb \
  --subnets subnet-xxx subnet-yyy \
  --security-groups sg-xxx

# Create target groups
aws elbv2 create-target-group \
  --name scrapbook-backend-tg \
  --protocol HTTP \
  --port 3001 \
  --vpc-id vpc-xxx \
  --health-check-path /health

# Create listeners
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTPS \
  --port 443 \
  --certificates CertificateArn=arn:aws:acm:... \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

### 7. Set Up CloudFront

```bash
# Create CloudFront distribution
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

### 8. Configure Route 53

```bash
# Create hosted zone (if not exists)
aws route53 create-hosted-zone --name scrapbook-builder.com

# Create A record pointing to CloudFront
aws route53 change-resource-record-sets \
  --hosted-zone-id Z123456 \
  --change-batch file://route53-changes.json
```

---

## Database Setup

### Run Migrations

```bash
# SSH into backend container or EC2 instance
docker exec -it scrapbook-backend bash

# Run migrations
npm run migrate

# Verify tables
psql $DATABASE_URL -c "\dt"
```

### Create Database Backups

```bash
# Manual backup
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql

# Automated backups (RDS handles this automatically)
# Configure backup retention in RDS settings
```

---

## SSL/TLS Configuration

### Using Let's Encrypt (Certbot)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d scrapbook-builder.com -d www.scrapbook-builder.com

# Auto-renewal (cron job)
sudo crontab -e
# Add: 0 0 * * * certbot renew --quiet
```

### Using AWS Certificate Manager

```bash
# Request certificate
aws acm request-certificate \
  --domain-name scrapbook-builder.com \
  --subject-alternative-names www.scrapbook-builder.com \
  --validation-method DNS

# Validate via Route 53
# ACM will provide CNAME records to add to Route 53
```

---

## Monitoring and Logging

### CloudWatch Setup

```bash
# Create log groups
aws logs create-log-group --log-group-name /ecs/scrapbook-backend
aws logs create-log-group --log-group-name /ecs/scrapbook-frontend

# Create alarms
aws cloudwatch put-metric-alarm \
  --alarm-name scrapbook-high-cpu \
  --alarm-description "Alert when CPU exceeds 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/ECS \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold
```

### Application Monitoring

Install monitoring tools:

```bash
# Install New Relic agent
npm install newrelic --save

# Install Sentry for error tracking
npm install @sentry/node --save
```

Configure in `backend/src/index.ts`:

```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

### Health Checks

Backend health endpoint (`/health`):

```typescript
app.get('/health', async (req, res) => {
  const health = {
    uptime: process.uptime(),
    timestamp: Date.now(),
    status: 'ok',
    services: {
      database: await checkDatabase(),
      redis: await checkRedis(),
      s3: await checkS3(),
    }
  };
  res.json(health);
});
```

---

## Backup and Recovery

### Database Backups

```bash
# Automated daily backups (RDS)
aws rds modify-db-instance \
  --db-instance-identifier scrapbook-prod-db \
  --backup-retention-period 7 \
  --preferred-backup-window "03:00-04:00"

# Manual snapshot
aws rds create-db-snapshot \
  --db-instance-identifier scrapbook-prod-db \
  --db-snapshot-identifier scrapbook-manual-$(date +%Y%m%d)
```

### S3 Asset Backups

```bash
# Enable versioning (already done in setup)
aws s3api put-bucket-versioning \
  --bucket scrapbook-assets-prod \
  --versioning-configuration Status=Enabled

# Cross-region replication
aws s3api put-bucket-replication \
  --bucket scrapbook-assets-prod \
  --replication-configuration file://replication-config.json
```

### Disaster Recovery Plan

1. **Database Recovery:**
   ```bash
   # Restore from snapshot
   aws rds restore-db-instance-from-db-snapshot \
     --db-instance-identifier scrapbook-prod-db-restored \
     --db-snapshot-identifier scrapbook-snapshot-xxx
   ```

2. **Application Recovery:**
   ```bash
   # Redeploy from last known good image
   docker-compose -f docker-compose.prod.yml pull
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Asset Recovery:**
   ```bash
   # Restore from S3 versioning
   aws s3api list-object-versions --bucket scrapbook-assets-prod
   aws s3api get-object --bucket scrapbook-assets-prod --key file.jpg --version-id xxx
   ```

---

## Scaling

### Horizontal Scaling (ECS)

```bash
# Update service desired count
aws ecs update-service \
  --cluster scrapbook-prod \
  --service scrapbook-backend \
  --desired-count 4

# Enable auto-scaling
aws application-autoscaling register-scalable-target \
  --service-namespace ecs \
  --resource-id service/scrapbook-prod/scrapbook-backend \
  --scalable-dimension ecs:service:DesiredCount \
  --min-capacity 2 \
  --max-capacity 10

# Create scaling policy
aws application-autoscaling put-scaling-policy \
  --service-namespace ecs \
  --resource-id service/scrapbook-prod/scrapbook-backend \
  --scalable-dimension ecs:service:DesiredCount \
  --policy-name cpu-scaling \
  --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration file://scaling-policy.json
```

### Database Scaling

```bash
# Vertical scaling (increase instance size)
aws rds modify-db-instance \
  --db-instance-identifier scrapbook-prod-db \
  --db-instance-class db.r5.large \
  --apply-immediately

# Read replicas
aws rds create-db-instance-read-replica \
  --db-instance-identifier scrapbook-prod-db-replica \
  --source-db-instance-identifier scrapbook-prod-db
```

### Redis Scaling

```bash
# Add cache nodes
aws elasticache modify-replication-group \
  --replication-group-id scrapbook-prod-redis \
  --num-cache-clusters 3
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Errors

```bash
# Check security group rules
aws ec2 describe-security-groups --group-ids sg-xxx

# Test connection
psql -h your-rds-endpoint.amazonaws.com -U scrapbook_user -d scrapbook_prod

# Check RDS logs
aws rds download-db-log-file-portion \
  --db-instance-identifier scrapbook-prod-db \
  --log-file-name error/postgresql.log
```

#### 2. High Memory Usage

```bash
# Check container metrics
docker stats

# Increase container memory limits in task definition
aws ecs register-task-definition --cli-input-json file://updated-task-def.json
```

#### 3. Slow API Responses

```bash
# Check Redis connection
redis-cli -h your-elasticache-endpoint.amazonaws.com ping

# Enable query logging in PostgreSQL
aws rds modify-db-parameter-group \
  --db-parameter-group-name scrapbook-params \
  --parameters "ParameterName=log_min_duration_statement,ParameterValue=1000"
```

#### 4. S3 Upload Failures

```bash
# Check bucket policy
aws s3api get-bucket-policy --bucket scrapbook-assets-prod

# Check CORS configuration
aws s3api get-bucket-cors --bucket scrapbook-assets-prod

# Test presigned URL generation
node -e "console.log(require('./backend/src/utils/s3.util').generatePresignedUrl('test.jpg'))"
```

### Logs Access

```bash
# View ECS logs
aws logs tail /ecs/scrapbook-backend --follow

# View application logs
docker logs -f scrapbook-backend

# Download logs for analysis
aws logs get-log-events \
  --log-group-name /ecs/scrapbook-backend \
  --log-stream-name ecs/backend/xxx \
  --output text > backend-logs.txt
```

---

## Security Checklist

- [ ] All environment variables are set securely
- [ ] JWT secrets are strong and unique
- [ ] Database uses strong passwords
- [ ] SSL/TLS certificates are valid
- [ ] Security groups follow least privilege principle
- [ ] S3 buckets have proper access policies
- [ ] Rate limiting is enabled
- [ ] CORS is properly configured
- [ ] Helmet.js is enabled for security headers
- [ ] Database backups are automated
- [ ] Monitoring and alerting are configured
- [ ] Logs are being collected and retained
- [ ] Secrets are stored in AWS Secrets Manager or similar

---

## Post-Deployment Checklist

- [ ] Run smoke tests on all endpoints
- [ ] Verify database migrations completed
- [ ] Test file upload functionality
- [ ] Test AI features (layout, caption, sticker generation)
- [ ] Test export functionality (PDF, ZIP, MP4, PNG)
- [ ] Test sharing functionality
- [ ] Verify SSL certificate is valid
- [ ] Check CloudFront distribution is serving content
- [ ] Verify monitoring and alerting are working
- [ ] Test auto-scaling triggers
- [ ] Document any deployment-specific configurations
- [ ] Update DNS records if needed
- [ ] Notify team of deployment completion

---

## Rollback Procedure

If issues are detected after deployment:

1. **Immediate rollback:**
   ```bash
   # Revert to previous task definition
   aws ecs update-service \
     --cluster scrapbook-prod \
     --service scrapbook-backend \
     --task-definition scrapbook-backend:previous-version
   ```

2. **Database rollback:**
   ```bash
   # Restore from snapshot (if schema changes were made)
   aws rds restore-db-instance-from-db-snapshot \
     --db-instance-identifier scrapbook-prod-db \
     --db-snapshot-identifier pre-deployment-snapshot
   ```

3. **Verify rollback:**
   ```bash
   # Check service health
   curl https://api.scrapbook-builder.com/health
   ```

---

## Support

For deployment support:
- Email: devops@scrapbook-builder.com
- Slack: #deployments
- On-call: PagerDuty rotation

---

## Additional Resources

- [AWS ECS Documentation](https://docs.aws.amazon.com/ecs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/docs/)
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)
