# Quick Deployment Guide

## Deployment Options

1. **AWS ECS (Recommended for Production)**
2. **Docker Compose (Simple VPS)**
3. **Heroku (Quick Deploy)**
4. **Vercel + Railway (Serverless)**

---

## Option 1: AWS ECS Deployment (Production-Ready)

### Prerequisites
- AWS Account
- AWS CLI installed and configured
- Domain name
- OpenAI API key

### Architecture
```
CloudFront (CDN) → ALB → ECS (Frontend + Backend)
                          ↓
                    RDS (PostgreSQL)
                    ElastiCache (Redis)
                    S3 (Assets)
```

### Step-by-Step Deployment

#### 1. Set Up AWS Infrastructure

```bash
# Install AWS CLI (if not installed)
brew install awscli

# Configure AWS credentials
aws configure
# Enter: Access Key ID, Secret Access Key, Region (us-east-1), Output format (json)
```

#### 2. Create RDS Database

```bash
# Create PostgreSQL database
aws rds create-db-instance \
  --db-instance-identifier scrapbook-prod-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.3 \
  --master-username scrapbook_admin \
  --master-user-password YOUR_STRONG_PASSWORD \
  --allocated-storage 100 \
  --storage-type gp3 \
  --backup-retention-period 7 \
  --multi-az \
  --storage-encrypted

# Wait for database to be available (5-10 minutes)
aws rds wait db-instance-available --db-instance-identifier scrapbook-prod-db

# Get database endpoint
aws rds describe-db-instances \
  --db-instance-identifier scrapbook-prod-db \
  --query 'DBInstances[0].Endpoint.Address' \
  --output text
```

#### 3. Create ElastiCache (Redis)

```bash
# Create Redis cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id scrapbook-prod-redis \
  --cache-node-type cache.t3.medium \
  --engine redis \
  --engine-version 7.0 \
  --num-cache-nodes 1

# Get Redis endpoint
aws elasticache describe-cache-clusters \
  --cache-cluster-id scrapbook-prod-redis \
  --show-cache-node-info \
  --query 'CacheClusters[0].CacheNodes[0].Endpoint.Address' \
  --output text
```

#### 4. Create S3 Buckets

```bash
# Create assets bucket
aws s3 mb s3://scrapbook-assets-prod-YOUR_UNIQUE_ID

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket scrapbook-assets-prod-YOUR_UNIQUE_ID \
  --versioning-configuration Status=Enabled

# Configure CORS
cat > s3-cors.json << 'EOF'
{
  "CORSRules": [
    {
      "AllowedOrigins": ["https://your-domain.com"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
      "AllowedHeaders": ["*"],
      "MaxAgeSeconds": 3000
    }
  ]
}
EOF

aws s3api put-bucket-cors \
  --bucket scrapbook-assets-prod-YOUR_UNIQUE_ID \
  --cors-configuration file://s3-cors.json
```

#### 5. Build and Push Docker Images

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Create ECR repositories
aws ecr create-repository --repository-name scrapbook-frontend
aws ecr create-repository --repository-name scrapbook-backend

# Build images
docker build -t scrapbook-frontend:latest -f frontend/Dockerfile ./frontend
docker build -t scrapbook-backend:latest -f backend/Dockerfile ./backend

# Tag images
docker tag scrapbook-frontend:latest YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/scrapbook-frontend:latest
docker tag scrapbook-backend:latest YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/scrapbook-backend:latest

# Push images
docker push YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/scrapbook-frontend:latest
docker push YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/scrapbook-backend:latest
```

#### 6. Create ECS Cluster and Services

```bash
# Create ECS cluster
aws ecs create-cluster --cluster-name scrapbook-prod

# Register task definitions (use provided JSON files)
aws ecs register-task-definition --cli-input-json file://.aws/task-definition-backend-production.json
aws ecs register-task-definition --cli-input-json file://.aws/task-definition-frontend-production.json

# Create services
aws ecs create-service \
  --cluster scrapbook-prod \
  --service-name scrapbook-backend \
  --task-definition scrapbook-backend:1 \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=ENABLED}"

aws ecs create-service \
  --cluster scrapbook-prod \
  --service-name scrapbook-frontend \
  --task-definition scrapbook-frontend:1 \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=ENABLED}"
```

#### 7. Set Up Application Load Balancer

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
  --health-check-path /health \
  --target-type ip

aws elbv2 create-target-group \
  --name scrapbook-frontend-tg \
  --protocol HTTP \
  --port 80 \
  --vpc-id vpc-xxx \
  --health-check-path / \
  --target-type ip

# Create listeners (after getting SSL certificate)
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTPS \
  --port 443 \
  --certificates CertificateArn=arn:aws:acm:... \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

#### 8. Configure Environment Variables

Update the task definitions with your actual values:
- Database URL (from RDS endpoint)
- Redis URL (from ElastiCache endpoint)
- S3 bucket name
- OpenAI API key
- JWT secrets (generate with `openssl rand -base64 32`)

#### 9. Run Database Migrations

```bash
# SSH into backend container or run as ECS task
aws ecs run-task \
  --cluster scrapbook-prod \
  --task-definition scrapbook-backend:1 \
  --overrides '{"containerOverrides":[{"name":"backend","command":["npm","run","migrate"]}]}'
```

#### 10. Set Up Domain and SSL

```bash
# Request SSL certificate
aws acm request-certificate \
  --domain-name your-domain.com \
  --subject-alternative-names www.your-domain.com api.your-domain.com \
  --validation-method DNS

# Create Route 53 records
aws route53 change-resource-record-sets \
  --hosted-zone-id YOUR_ZONE_ID \
  --change-batch file://route53-changes.json
```

### Cost Estimate (Monthly)
- ECS Fargate (2 tasks): ~$50
- RDS db.t3.medium: ~$60
- ElastiCache cache.t3.medium: ~$50
- S3 + Data Transfer: ~$20
- ALB: ~$20
- **Total: ~$200/month**

---

## Option 2: Docker Compose on VPS (Simple & Cheap)

### Prerequisites
- VPS (DigitalOcean, Linode, AWS EC2)
- Domain name
- SSH access

### Step-by-Step

#### 1. Set Up VPS

```bash
# Create a droplet on DigitalOcean or EC2 instance
# Recommended: Ubuntu 22.04, 4GB RAM, 2 vCPUs

# SSH into server
ssh root@your-server-ip
```

#### 2. Install Docker

```bash
# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install docker-compose -y

# Verify installation
docker --version
docker-compose --version
```

#### 3. Clone Repository

```bash
# Install git
apt install git -y

# Clone your repository
git clone https://github.com/your-username/ai-scrapbook-builder.git
cd ai-scrapbook-builder
```

#### 4. Configure Environment

```bash
# Copy and edit backend .env
cp backend/.env.example backend/.env
nano backend/.env

# Update these values:
# - DATABASE_URL (use postgres service name)
# - REDIS_URL (use redis service name)
# - JWT_SECRET (generate secure one)
# - AWS credentials
# - OPENAI_API_KEY
# - ALLOWED_ORIGINS (your domain)

# Copy and edit frontend .env
cp frontend/.env.example frontend/.env
nano frontend/.env

# Update:
# - VITE_API_URL (your domain/api)
```

#### 5. Build and Start Services

```bash
# Build images
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

#### 6. Run Migrations

```bash
# Run database migrations
docker-compose -f docker-compose.prod.yml exec backend npm run migrate
```

#### 7. Set Up Nginx and SSL

```bash
# Install Nginx
apt install nginx -y

# Install Certbot
apt install certbot python3-certbot-nginx -y

# Create Nginx config
cat > /etc/nginx/sites-available/scrapbook << 'EOF'
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
EOF

# Enable site
ln -s /etc/nginx/sites-available/scrapbook /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx

# Get SSL certificate
certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal
certbot renew --dry-run
```

#### 8. Set Up Firewall

```bash
# Configure UFW
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

### Cost Estimate (Monthly)
- VPS (4GB RAM): ~$20-40
- Domain: ~$12/year
- **Total: ~$20-40/month**

---

## Option 3: Heroku (Quick Deploy)

### Prerequisites
- Heroku account
- Heroku CLI installed

### Step-by-Step

```bash
# Install Heroku CLI
brew tap heroku/brew && brew install heroku

# Login
heroku login

# Create apps
heroku create scrapbook-backend
heroku create scrapbook-frontend

# Add PostgreSQL
heroku addons:create heroku-postgresql:standard-0 -a scrapbook-backend

# Add Redis
heroku addons:create heroku-redis:premium-0 -a scrapbook-backend

# Set environment variables
heroku config:set NODE_ENV=production -a scrapbook-backend
heroku config:set JWT_SECRET=$(openssl rand -base64 32) -a scrapbook-backend
heroku config:set OPENAI_API_KEY=your-key -a scrapbook-backend
# ... set all other env vars

# Deploy backend
git subtree push --prefix backend heroku-backend main

# Deploy frontend
git subtree push --prefix frontend heroku-frontend main

# Run migrations
heroku run npm run migrate -a scrapbook-backend
```

### Cost Estimate (Monthly)
- Dyno (Standard): ~$25
- PostgreSQL (Standard): ~$50
- Redis (Premium): ~$15
- **Total: ~$90/month**

---

## Option 4: Vercel + Railway (Serverless)

### Frontend on Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy frontend
cd frontend
vercel --prod

# Set environment variables in Vercel dashboard
# VITE_API_URL=your-railway-backend-url
```

### Backend on Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Create project
railway init

# Deploy backend
cd backend
railway up

# Add PostgreSQL
railway add postgresql

# Add Redis
railway add redis

# Set environment variables in Railway dashboard
```

### Cost Estimate (Monthly)
- Vercel (Pro): ~$20
- Railway (Starter): ~$5-20
- **Total: ~$25-40/month**

---

## Post-Deployment Checklist

- [ ] Database migrations completed
- [ ] SSL certificate installed
- [ ] Environment variables set
- [ ] Health checks passing
- [ ] File uploads working
- [ ] AI features working
- [ ] Export functionality working
- [ ] Monitoring set up
- [ ] Backups configured
- [ ] Domain DNS configured
- [ ] CORS configured correctly

---

## Monitoring & Maintenance

### Health Checks

```bash
# Backend health
curl https://api.your-domain.com/health

# Frontend
curl https://your-domain.com
```

### Logs

```bash
# Docker Compose
docker-compose logs -f

# AWS ECS
aws logs tail /ecs/scrapbook-backend --follow

# Heroku
heroku logs --tail -a scrapbook-backend
```

### Backups

```bash
# PostgreSQL backup
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql

# S3 backup (enable versioning)
aws s3api put-bucket-versioning \
  --bucket your-bucket \
  --versioning-configuration Status=Enabled
```

---

## Scaling

### Horizontal Scaling (ECS)

```bash
# Scale backend
aws ecs update-service \
  --cluster scrapbook-prod \
  --service scrapbook-backend \
  --desired-count 4
```

### Database Scaling

```bash
# Upgrade RDS instance
aws rds modify-db-instance \
  --db-instance-identifier scrapbook-prod-db \
  --db-instance-class db.r5.large
```

---

## Troubleshooting

### Issue: Database Connection Failed
```bash
# Check security groups
# Ensure backend can reach RDS on port 5432
```

### Issue: High Memory Usage
```bash
# Increase container memory in task definition
# Or scale horizontally
```

### Issue: Slow Performance
```bash
# Enable Redis caching
# Add CloudFront CDN
# Optimize database queries
```

---

## Need Help?

- AWS Documentation: https://docs.aws.amazon.com/
- Docker Documentation: https://docs.docker.com/
- Heroku Documentation: https://devcenter.heroku.com/
- Railway Documentation: https://docs.railway.app/

For project-specific help, see [DEPLOYMENT.md](DEPLOYMENT.md)
