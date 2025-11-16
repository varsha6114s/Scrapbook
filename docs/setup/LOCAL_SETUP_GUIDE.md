# Local Setup Guide - AI Scrapbook Builder

## Current Status
✅ Node.js v22.14.0 installed
✅ npm v10.9.2 installed
✅ Environment files configured
❌ Docker not installed
❌ PostgreSQL not installed locally
❌ Redis not installed locally

---

## Quick Start Options

You have **3 options** to run this project locally:

### Option 1: Full Docker Setup (Recommended)
Best for: Complete isolation, production-like environment

### Option 2: Docker for Services Only
Best for: Development with local code changes

### Option 3: Native Installation (No Docker)
Best for: If you can't install Docker

---

## Option 1: Full Docker Setup (Recommended)

### Step 1: Install Docker Desktop

**For macOS:**
```bash
# Download Docker Desktop from:
# https://www.docker.com/products/docker-desktop/

# Or install via Homebrew:
brew install --cask docker
```

After installation, start Docker Desktop from Applications.

### Step 2: Start All Services

```bash
# Start PostgreSQL and Redis
docker compose up -d postgres redis

# Wait for services to be ready (about 30 seconds)
docker compose logs -f postgres redis
# Press Ctrl+C when you see "database system is ready to accept connections"
```

### Step 3: Install Dependencies

```bash
# Install all dependencies (root, frontend, backend)
npm install
```

### Step 4: Run Database Migrations

```bash
# Navigate to backend
cd backend

# Run migrations
npm run migrate

# Go back to root
cd ..
```

### Step 5: Start Development Servers

```bash
# Start both frontend and backend
npm run dev

# Or start them separately in different terminals:
# Terminal 1:
npm run dev:backend

# Terminal 2:
npm run dev:frontend
```

### Step 6: Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

---

## Option 2: Docker for Services Only (Current Best Option)

Since Docker isn't installed yet, this is the easiest path:

### Step 1: Install Docker Desktop

```bash
# Install via Homebrew
brew install --cask docker

# Or download from: https://www.docker.com/products/docker-desktop/
```

### Step 2: Start Database Services

```bash
# Start only PostgreSQL and Redis
make dev

# Or manually:
docker compose up -d postgres redis
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Run Migrations

```bash
cd backend
npm run migrate
cd ..
```

### Step 5: Start Development

```bash
# Start both servers
npm run dev
```

---

## Option 3: Native Installation (No Docker)

If you can't install Docker, install services natively:

### Step 1: Install PostgreSQL

```bash
# Install via Homebrew
brew install postgresql@15

# Start PostgreSQL
brew services start postgresql@15

# Create database
createdb scrapbook_db
```

### Step 2: Install Redis

```bash
# Install via Homebrew
brew install redis

# Start Redis
brew services start redis
```

### Step 3: Verify Services

```bash
# Test PostgreSQL
psql -U postgres -d scrapbook_db -c "SELECT version();"

# Test Redis
redis-cli ping
# Should return: PONG
```

### Step 4: Install Dependencies

```bash
npm install
```

### Step 5: Run Migrations

```bash
cd backend
npm run migrate
cd ..
```

### Step 6: Start Development

```bash
npm run dev
```

---

## Configuration

### Backend Environment Variables

The backend `.env` file is already configured for local development. You need to update:

1. **AWS S3 Credentials** (optional for local dev):
   ```env
   AWS_ACCESS_KEY_ID=your-actual-key
   AWS_SECRET_ACCESS_KEY=your-actual-secret
   S3_BUCKET_NAME=your-bucket-name
   ```

2. **OpenAI API Key** (required for AI features):
   ```env
   OPENAI_API_KEY=sk-your-actual-openai-key
   ```

3. **JWT Secrets** (generate secure ones):
   ```bash
   # Generate secure secrets
   openssl rand -base64 32
   ```

### Frontend Environment Variables

Already configured in `frontend/.env`. No changes needed for local development.

---

## Verify Installation

### Check Services

```bash
# Check Docker services (if using Docker)
docker compose ps

# Check PostgreSQL
psql -U postgres -d scrapbook_db -c "SELECT version();"

# Check Redis
redis-cli ping
```

### Check Application

```bash
# Backend health check
curl http://localhost:3001/health

# Frontend (open in browser)
open http://localhost:5173
```

---

## Common Issues & Solutions

### Issue 1: Port Already in Use

```bash
# Find process using port 3001
lsof -ti:3001

# Kill the process
kill -9 $(lsof -ti:3001)

# Or change port in backend/.env
PORT=3002
```

### Issue 2: Database Connection Failed

```bash
# Check if PostgreSQL is running
docker compose ps postgres
# Or for native: brew services list | grep postgresql

# Restart PostgreSQL
docker compose restart postgres
# Or for native: brew services restart postgresql@15
```

### Issue 3: Redis Connection Failed

```bash
# Check if Redis is running
docker compose ps redis
# Or for native: brew services list | grep redis

# Restart Redis
docker compose restart redis
# Or for native: brew services restart redis
```

### Issue 4: Migration Errors

```bash
# Reset database and re-run migrations
cd backend
npm run migrate:reset
npm run migrate
cd ..
```

### Issue 5: Module Not Found

```bash
# Clean install
rm -rf node_modules frontend/node_modules backend/node_modules
npm install
```

---

## Development Workflow

### Daily Workflow

```bash
# 1. Start services (if using Docker)
docker compose up -d postgres redis

# 2. Start development servers
npm run dev

# 3. Make changes to code (auto-reloads)

# 4. Stop when done
# Press Ctrl+C in terminal

# 5. Stop Docker services (optional)
docker compose down
```

### Useful Commands

```bash
# View logs
docker compose logs -f

# Access PostgreSQL shell
docker compose exec postgres psql -U postgres -d scrapbook_db

# Access Redis CLI
docker compose exec redis redis-cli

# Run backend tests
cd backend && npm test

# Run frontend tests
cd frontend && npm test

# Build for production
npm run build

# Format code
npm run format
```

---

## Next Steps

1. **Install Docker Desktop** (if not already)
2. **Start services**: `docker compose up -d postgres redis`
3. **Install dependencies**: `npm install`
4. **Run migrations**: `cd backend && npm run migrate`
5. **Start development**: `npm run dev`
6. **Open browser**: http://localhost:5173

---

## Need Help?

- Check the main [README.md](README.md)
- Read [QUICK_START_GUIDE.md](QUICK_START_GUIDE.md)
- Review [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment

---

## Optional: Configure AI Features

To enable AI features (layout generation, captions, stickers):

1. Get an OpenAI API key from: https://platform.openai.com/api-keys
2. Update `backend/.env`:
   ```env
   OPENAI_API_KEY=sk-your-actual-key
   ```
3. Restart backend server

Without an OpenAI key, the app will work but AI features will be disabled.

---

## Optional: Configure AWS S3

For file uploads to work properly:

1. Create an AWS account
2. Create an S3 bucket
3. Create IAM user with S3 access
4. Update `backend/.env`:
   ```env
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your-key
   AWS_SECRET_ACCESS_KEY=your-secret
   S3_BUCKET_NAME=your-bucket
   ```
5. Run S3 configuration script:
   ```bash
   cd backend
   npm run configure-s3
   ```

For local development, you can skip this and files will be stored locally.
