# 🚀 Get Started - AI Scrapbook Builder

Welcome! This guide will help you get the AI-Powered Scrapbook Builder running on your machine.

---

## 📋 What You Need

Before starting, make sure you have:

- ✅ **Node.js v20+** (you have v22.14.0 ✓)
- ✅ **npm v8+** (you have v10.9.2 ✓)
- ❌ **Docker Desktop** (not installed yet)

---

## 🎯 Quick Start (3 Steps)

### Step 1: Install Docker Desktop

Docker is required to run PostgreSQL and Redis locally.

**For macOS:**
```bash
# Option A: Download installer
# Visit: https://www.docker.com/products/docker-desktop/

# Option B: Install via Homebrew (recommended)
brew install --cask docker
```

After installation:
1. Open **Docker Desktop** from Applications
2. Wait for Docker to start (you'll see a whale icon in the menu bar)
3. Come back here!

### Step 2: Run the Setup Script

We've created a simple script to get everything running:

```bash
# Make the script executable (already done)
chmod +x start.sh

# Run the script
./start.sh
```

The script will:
- ✓ Check all prerequisites
- ✓ Start PostgreSQL and Redis
- ✓ Install dependencies
- ✓ Run database migrations
- ✓ Start development servers

### Step 3: Open Your Browser

Once the servers start, open:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/health

That's it! You're ready to create scrapbooks! 🎨

---

## 🛠️ Manual Setup (Alternative)

If you prefer to run commands manually:

### 1. Install Docker Desktop

See Step 1 above.

### 2. Start Database Services

```bash
# Start PostgreSQL and Redis
docker compose up -d postgres redis

# Verify they're running
docker compose ps
```

### 3. Install Dependencies

```bash
# Install all dependencies (root, frontend, backend)
npm install
```

### 4. Run Database Migrations

```bash
# Navigate to backend
cd backend

# Run migrations
npm run migrate

# Go back to root
cd ..
```

### 5. Start Development Servers

```bash
# Start both frontend and backend
npm run dev

# Or start them separately:
# Terminal 1: npm run dev:backend
# Terminal 2: npm run dev:frontend
```

---

## 🔧 Configuration

### Required Configuration

The app will work out of the box for basic features. For full functionality:

#### 1. OpenAI API Key (for AI features)

Get a key from: https://platform.openai.com/api-keys

Edit `backend/.env`:
```env
OPENAI_API_KEY=sk-your-actual-key-here
```

#### 2. AWS S3 (for cloud storage)

Create an S3 bucket and get credentials from AWS.

Edit `backend/.env`:
```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
S3_BUCKET_NAME=your-bucket-name
```

#### 3. JWT Secrets (for production)

Generate secure secrets:
```bash
openssl rand -base64 32
```

Edit `backend/.env`:
```env
JWT_SECRET=your-generated-secret
JWT_REFRESH_SECRET=your-other-generated-secret
```

### Optional Configuration

All other settings in `.env` files have sensible defaults for local development.

---

## 📚 Available Commands

### Development

```bash
# Start everything
npm run dev

# Start frontend only
npm run dev:frontend

# Start backend only
npm run dev:backend

# Build for production
npm run build

# Run tests
npm run test
```

### Docker Services

```bash
# Start services
docker compose up -d postgres redis

# Stop services
docker compose down

# View logs
docker compose logs -f

# Reset database (WARNING: deletes data)
docker compose down -v
```

### Database

```bash
# Run migrations
cd backend && npm run migrate

# Reset database
cd backend && npm run migrate:reset

# Access PostgreSQL shell
docker compose exec postgres psql -U postgres -d scrapbook_db
```

### Using the Helper Script

```bash
# Interactive menu
./start.sh

# The script offers:
# 1. Start everything
# 2. Start services only
# 3. Install dependencies
# 4. Run migrations
# 5. Stop services
# 6. View logs
# 7. Reset database
```

---

## 🎨 Using the Application

### Create Your First Scrapbook

1. **Open the app**: http://localhost:5173
2. **Click "New Project"**
3. **Upload photos** (drag & drop or click upload)
4. **Use AI to generate a layout**:
   - Click "AI Tools" → "Layout Generator"
   - Select 3-6 photos
   - Click "Generate Layouts"
   - Choose your favorite and click "Apply"
5. **Customize**:
   - Move and resize elements
   - Apply filters
   - Add captions with AI
   - Add stickers
6. **Export**:
   - Click "Export"
   - Choose format (PDF, PNG, ZIP, MP4)
   - Download your scrapbook!

### Key Features to Try

- **AI Layout Generator**: Automatically arrange photos
- **AI Caption Writer**: Generate captions in different tones
- **AI Sticker Generator**: Create themed stickers
- **Multi-page Support**: Create albums with multiple pages
- **Filters & Effects**: Apply Instagram-like filters
- **Drawing Tools**: Draw directly on canvas
- **Animations**: Add animations to elements
- **Auto-save**: Your work is saved automatically
- **Export**: Multiple export formats
- **Sharing**: Generate shareable links

---

## 🐛 Troubleshooting

### Docker Issues

**Problem**: "Cannot connect to Docker daemon"
```bash
# Solution: Start Docker Desktop
# Open Docker Desktop from Applications
```

**Problem**: "Port already in use"
```bash
# Solution: Stop the conflicting service
lsof -ti:5432 | xargs kill -9  # PostgreSQL
lsof -ti:6379 | xargs kill -9  # Redis
lsof -ti:3001 | xargs kill -9  # Backend
lsof -ti:5173 | xargs kill -9  # Frontend
```

### Database Issues

**Problem**: "Database connection failed"
```bash
# Solution: Restart PostgreSQL
docker compose restart postgres

# Wait a few seconds, then try again
```

**Problem**: "Relation does not exist"
```bash
# Solution: Run migrations
cd backend
npm run migrate
cd ..
```

### Installation Issues

**Problem**: "Module not found"
```bash
# Solution: Clean install
rm -rf node_modules frontend/node_modules backend/node_modules
npm install
```

**Problem**: "npm install fails"
```bash
# Solution: Clear npm cache
npm cache clean --force
npm install
```

### Application Issues

**Problem**: "AI features not working"
```bash
# Solution: Add OpenAI API key to backend/.env
OPENAI_API_KEY=sk-your-key
# Then restart backend: npm run dev:backend
```

**Problem**: "File upload fails"
```bash
# Solution: Check backend logs
# Either configure AWS S3 or files will be stored locally
```

---

## 📖 Documentation

- **[README.md](README.md)** - Project overview
- **[LOCAL_SETUP_GUIDE.md](LOCAL_SETUP_GUIDE.md)** - Detailed setup instructions
- **[QUICK_START_GUIDE.md](QUICK_START_GUIDE.md)** - User guide for the app
- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - API reference
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Production deployment
- **[DEPLOYMENT_QUICK_GUIDE.md](DEPLOYMENT_QUICK_GUIDE.md)** - Quick deployment options

---

## 🚀 Next Steps

### For Development

1. **Explore the codebase**:
   - `frontend/src/` - React components
   - `backend/src/` - Express API
   - `backend/migrations/` - Database schema

2. **Read the documentation**:
   - Check out the guides in the root directory
   - Review component documentation in `frontend/src/components/`

3. **Make changes**:
   - Both frontend and backend have hot-reload
   - Changes appear instantly in the browser

### For Production

1. **Review deployment options**:
   - See [DEPLOYMENT_QUICK_GUIDE.md](DEPLOYMENT_QUICK_GUIDE.md)
   - Choose: AWS ECS, Docker VPS, Heroku, or Vercel

2. **Configure production settings**:
   - Set strong JWT secrets
   - Configure AWS S3
   - Set up monitoring

3. **Deploy**:
   - Follow the deployment guide for your chosen platform
   - Run migrations on production database
   - Test all features

---

## 💡 Tips

### Development Tips

- **Use the helper script**: `./start.sh` for common tasks
- **Check logs**: `docker compose logs -f` to debug issues
- **Hot reload**: Both servers reload on file changes
- **Database GUI**: Use TablePlus or pgAdmin to view data
- **Redis GUI**: Use RedisInsight to view cache

### Performance Tips

- **Optimize images**: Use web-optimized JPEGs
- **Limit elements**: Keep under 50 elements per page
- **Use filters sparingly**: Too many can slow rendering
- **Clear cache**: `docker compose exec redis redis-cli FLUSHALL`

### Workflow Tips

- **Start with AI**: Use AI layout generator first
- **Customize after**: Tweak AI-generated layouts
- **Save often**: Manual saves create version backups
- **Use tags**: Organize projects with descriptive tags
- **Test exports**: Preview before final export

---

## 🆘 Getting Help

### Resources

- **Documentation**: Check the docs in this repository
- **Logs**: `docker compose logs -f` for debugging
- **Health Check**: http://localhost:3001/health

### Common Questions

**Q: Do I need AWS S3?**
A: No, for local development files are stored locally. S3 is only needed for production.

**Q: Do I need OpenAI API key?**
A: Only if you want to use AI features (layout, caption, sticker generation). The app works without it.

**Q: Can I use a different database?**
A: The app is designed for PostgreSQL. Using another database would require code changes.

**Q: How do I deploy to production?**
A: See [DEPLOYMENT_QUICK_GUIDE.md](DEPLOYMENT_QUICK_GUIDE.md) for multiple deployment options.

**Q: Is there a demo?**
A: Yes! Check [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for a guided demo.

---

## 🎉 You're Ready!

You now have everything you need to:
- ✅ Run the application locally
- ✅ Develop new features
- ✅ Deploy to production
- ✅ Create amazing scrapbooks!

**Start the app**: `./start.sh` or `npm run dev`

**Happy coding!** 🚀

---

**Need help?** Check the documentation or review the troubleshooting section above.
