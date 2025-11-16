# ⚡ Quick Reference - AI Scrapbook Builder

One-page reference for common tasks.

---

## 🚀 Getting Started

### First Time Setup
```bash
# 1. Install Docker Desktop (if not installed)
brew install --cask docker

# 2. Run the setup script
./start.sh

# 3. Choose option 1 (Start everything)
```

### Daily Development
```bash
# Start services and dev servers
./start.sh
# Choose option 1

# Or manually:
docker compose up -d postgres redis
npm run dev
```

---

## 📝 Common Commands

### Development
```bash
npm run dev              # Start both frontend & backend
npm run dev:frontend     # Start frontend only (port 5173)
npm run dev:backend      # Start backend only (port 3001)
npm run build            # Build for production
npm test                 # Run all tests
```

### Docker Services
```bash
docker compose up -d postgres redis    # Start services
docker compose down                    # Stop services
docker compose ps                      # Check status
docker compose logs -f                 # View logs
docker compose down -v                 # Reset (deletes data!)
```

### Database
```bash
cd backend
npm run migrate          # Run migrations
npm run migrate:reset    # Reset database

# Access PostgreSQL shell
docker compose exec postgres psql -U postgres -d scrapbook_db
```

### Redis
```bash
# Access Redis CLI
docker compose exec redis redis-cli

# Clear cache
docker compose exec redis redis-cli FLUSHALL
```

---

## 🌐 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001 |
| Backend Health | http://localhost:3001/health |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

---

## 🔧 Configuration Files

### Backend Environment
**File**: `backend/.env`

**Required for AI features**:
```env
OPENAI_API_KEY=sk-your-key
```

**Required for cloud storage**:
```env
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
S3_BUCKET_NAME=your-bucket
```

**Required for production**:
```env
JWT_SECRET=generate-with-openssl-rand-base64-32
JWT_REFRESH_SECRET=generate-with-openssl-rand-base64-32
```

### Frontend Environment
**File**: `frontend/.env`

Usually no changes needed for local dev:
```env
VITE_API_URL=http://localhost:3001
VITE_ENABLE_AI_FEATURES=true
VITE_ENABLE_EXPORT=true
```

---

## 🐛 Troubleshooting

### Docker not running
```bash
# Start Docker Desktop from Applications
# Or: open -a Docker
```

### Port already in use
```bash
# Kill process on port
lsof -ti:3001 | xargs kill -9  # Backend
lsof -ti:5173 | xargs kill -9  # Frontend
lsof -ti:5432 | xargs kill -9  # PostgreSQL
lsof -ti:6379 | xargs kill -9  # Redis
```

### Database connection failed
```bash
# Restart PostgreSQL
docker compose restart postgres
# Wait 10 seconds, then try again
```

### Module not found
```bash
# Clean install
rm -rf node_modules frontend/node_modules backend/node_modules
npm install
```

### Migration errors
```bash
cd backend
npm run migrate:reset
npm run migrate
cd ..
```

---

## 📦 Project Structure

```
ai-scrapbook-builder/
├── frontend/           # React app (port 5173)
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── hooks/      # Custom hooks
│   │   ├── services/   # API services
│   │   └── types/      # TypeScript types
│   └── package.json
│
├── backend/            # Express API (port 3001)
│   ├── src/
│   │   ├── routes/     # API routes
│   │   ├── controllers/# Request handlers
│   │   ├── services/   # Business logic
│   │   └── middleware/ # Express middleware
│   ├── migrations/     # Database migrations
│   └── package.json
│
├── docker-compose.yml  # Local services
├── start.sh           # Helper script
└── package.json       # Root package
```

---

## 🔌 Key API Endpoints

```bash
# Health check
GET /health

# Authentication
POST /api/auth/register
POST /api/auth/login

# Projects
GET    /api/projects
POST   /api/projects
GET    /api/projects/:id
PUT    /api/projects/:id
DELETE /api/projects/:id

# Assets
POST   /api/assets/upload
GET    /api/assets
DELETE /api/assets/:id

# AI Features
POST /api/ai/generate-layout
POST /api/ai/generate-caption
POST /api/ai/generate-sticker

# Export
POST /api/export/pdf
POST /api/export/png
POST /api/export/zip
POST /api/export/mp4

# Sharing
POST   /api/share
GET    /api/share/:token
DELETE /api/share/:token
```

---

## 🧪 Testing

```bash
# Frontend tests (Playwright)
cd frontend
npm test                    # Run all tests
npm run test:ui            # Interactive UI
npm run test:headed        # With browser
npm run test:chrome        # Chrome only
npm run test:integration   # Integration tests

# Backend tests (Jest)
cd backend
npm test                   # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # With coverage
npm run test:integration   # Integration tests
npm run test:load          # Load tests
```

---

## 🚀 Deployment

### Quick Deploy Options

**1. Docker VPS** (Easiest)
```bash
# On your VPS
git clone <repo>
cd ai-scrapbook-builder
docker compose -f docker-compose.prod.yml up -d
```

**2. Heroku** (Fastest)
```bash
heroku create scrapbook-app
git push heroku main
```

**3. AWS ECS** (Production)
```bash
# See DEPLOYMENT_QUICK_GUIDE.md
# Requires: RDS, ElastiCache, S3, ECS setup
```

**4. Vercel + Railway** (Modern)
```bash
# Frontend on Vercel
cd frontend && vercel --prod

# Backend on Railway
cd backend && railway up
```

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [GET_STARTED.md](GET_STARTED.md) | Quick start guide |
| [LOCAL_SETUP_GUIDE.md](LOCAL_SETUP_GUIDE.md) | Detailed setup |
| [DEPLOYMENT_QUICK_GUIDE.md](DEPLOYMENT_QUICK_GUIDE.md) | Deployment options |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Project overview |
| [README.md](README.md) | Main documentation |
| [QUICK_START_GUIDE.md](QUICK_START_GUIDE.md) | User guide |
| [API_DOCUMENTATION.md](API_DOCUMENTATION.md) | API reference |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Full deployment guide |

---

## 💡 Tips

### Development
- Use `./start.sh` for common tasks
- Both servers have hot-reload
- Check logs: `docker compose logs -f`
- Database GUI: TablePlus or pgAdmin
- Redis GUI: RedisInsight

### Performance
- Optimize images before upload
- Keep under 50 elements per page
- Use filters sparingly
- Clear Redis cache if slow

### Workflow
- Start with AI layout generator
- Customize AI-generated layouts
- Manual saves create version backups
- Use tags to organize projects
- Test exports before final export

---

## 🆘 Quick Help

### Services not starting?
```bash
# Check Docker is running
docker ps

# Restart everything
docker compose down
docker compose up -d postgres redis
```

### App not loading?
```bash
# Check backend health
curl http://localhost:3001/health

# Check frontend
curl http://localhost:5173
```

### Database issues?
```bash
# Reset database
docker compose down -v
docker compose up -d postgres redis
cd backend && npm run migrate
```

### Still stuck?
1. Check logs: `docker compose logs -f`
2. Review [GET_STARTED.md](GET_STARTED.md)
3. See troubleshooting in [LOCAL_SETUP_GUIDE.md](LOCAL_SETUP_GUIDE.md)

---

## 🎯 Next Steps

### For Development
1. Run `./start.sh`
2. Open http://localhost:5173
3. Start coding!

### For Production
1. Choose deployment option
2. Configure environment variables
3. Follow [DEPLOYMENT_QUICK_GUIDE.md](DEPLOYMENT_QUICK_GUIDE.md)

---

**Quick Start**: `./start.sh` → Choose option 1 → Open http://localhost:5173

**Need Help?** Check [GET_STARTED.md](GET_STARTED.md) or [LOCAL_SETUP_GUIDE.md](LOCAL_SETUP_GUIDE.md)
