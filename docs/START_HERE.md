# 🎯 START HERE - Your 5-Minute Setup Guide

**Welcome!** This guide will get you running in 5 minutes.

---

## ✅ What You Have

- ✅ Node.js v22.14.0
- ✅ npm v10.9.2
- ✅ Dependencies installed
- ✅ Environment files configured

## ❌ What You Need

- ❌ Docker Desktop (required for PostgreSQL & Redis)

---

## 🚀 Step 1: Install Docker Desktop (2 minutes)

### Option A: Homebrew (Recommended)
```bash
brew install --cask docker
```

### Option B: Download Installer
1. Visit: https://www.docker.com/products/docker-desktop/
2. Download for macOS
3. Install and open Docker Desktop

**Wait for Docker to start** (you'll see a whale icon in your menu bar)

---

## 🎮 Step 2: Run the App (1 minute)

```bash
./start.sh
```

**Choose option 1** when prompted.

The script will:
1. ✓ Start PostgreSQL and Redis
2. ✓ Run database migrations
3. ✓ Start frontend and backend servers

---

## 🌐 Step 3: Open Your Browser (30 seconds)

Open: **http://localhost:5173**

You should see the AI Scrapbook Builder!

---

## 🎨 Step 4: Create Your First Scrapbook (2 minutes)

1. Click **"New Project"**
2. Enter a title (e.g., "My First Scrapbook")
3. Click **"Create"**
4. Upload some photos (drag & drop)
5. Click **"AI Tools"** → **"Layout Generator"**
6. Select 3-6 photos
7. Click **"Generate Layouts"**
8. Choose a layout and click **"Apply"**

**Done!** You've created your first AI-generated scrapbook! 🎉

---

## 📖 What's Next?

### Explore Features
- Try different AI layouts
- Add captions with AI
- Generate stickers
- Apply filters
- Add animations
- Export to PDF

### Read Documentation
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Common commands
- **[QUICK_START_GUIDE.md](QUICK_START_GUIDE.md)** - User guide
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Project overview

### Deploy to Production
- **[DEPLOYMENT_QUICK_GUIDE.md](DEPLOYMENT_QUICK_GUIDE.md)** - Deployment options

---

## 🐛 Troubleshooting

### Docker Desktop not installed?
```bash
# Install via Homebrew
brew install --cask docker

# Or download from:
# https://www.docker.com/products/docker-desktop/
```

### Script fails?
```bash
# Make sure Docker Desktop is running
# Look for whale icon in menu bar

# Then try again
./start.sh
```

### Port already in use?
```bash
# Kill processes on ports
lsof -ti:3001 | xargs kill -9
lsof -ti:5173 | xargs kill -9
lsof -ti:5432 | xargs kill -9
lsof -ti:6379 | xargs kill -9

# Try again
./start.sh
```

### Still having issues?
Check **[GET_STARTED.md](GET_STARTED.md)** for detailed troubleshooting.

---

## 💡 Quick Tips

### Daily Development
```bash
# Start everything
./start.sh

# Or manually
docker compose up -d postgres redis
npm run dev
```

### Stop Everything
```bash
# Press Ctrl+C in terminal (stops dev servers)

# Stop Docker services
docker compose down
```

### View Logs
```bash
docker compose logs -f
```

### Reset Database
```bash
./start.sh
# Choose option 7
```

---

## 🎯 Your Checklist

- [ ] Install Docker Desktop
- [ ] Run `./start.sh`
- [ ] Choose option 1
- [ ] Open http://localhost:5173
- [ ] Create a project
- [ ] Upload photos
- [ ] Generate AI layout
- [ ] Explore features!

---

## 📞 Need Help?

### Quick Help
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - One-page reference
- **[GET_STARTED.md](GET_STARTED.md)** - Detailed setup guide

### Full Documentation
- **[README.md](README.md)** - Project overview
- **[LOCAL_SETUP_GUIDE.md](LOCAL_SETUP_GUIDE.md)** - Complete setup
- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - API reference

---

## 🚀 Ready to Start?

```bash
# 1. Install Docker Desktop
brew install --cask docker

# 2. Wait for Docker to start (whale icon in menu bar)

# 3. Run the setup script
./start.sh

# 4. Choose option 1

# 5. Open http://localhost:5173

# 6. Start creating! 🎨
```

---

**That's it!** You're ready to build amazing scrapbooks with AI! 🎉

**Questions?** Check [GET_STARTED.md](GET_STARTED.md) or [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
