# 🗂️ Project Index - AI Scrapbook Builder

**Quick navigation to everything in this project.**

---

## ⚡ Quick Start

**New here?** Follow these steps:

1. **[docs/START_HERE.md](docs/START_HERE.md)** ⭐ - 5-minute quick start
2. **[start.sh](start.sh)** - Run this script to get started
3. **[docs/setup/GET_STARTED.md](docs/setup/GET_STARTED.md)** - Complete setup guide

---

## 📚 Documentation

**All documentation is in the [docs/](docs/) folder**

### Essential Docs
- **[docs/README.md](docs/README.md)** - Documentation hub
- **[docs/START_HERE.md](docs/START_HERE.md)** - Quick start
- **[docs/reference/QUICK_REFERENCE.md](docs/reference/QUICK_REFERENCE.md)** - Command reference
- **[docs/DIRECTORY_STRUCTURE.md](docs/DIRECTORY_STRUCTURE.md)** - Complete file structure

### By Category
- **[docs/setup/](docs/setup/)** - Setup & installation guides
- **[docs/deployment/](docs/deployment/)** - Deployment guides
- **[docs/guides/](docs/guides/)** - User & feature guides
- **[docs/reference/](docs/reference/)** - Reference documentation
- **[docs/architecture/](docs/architecture/)** - Architecture & design
- **[docs/implementation-tasks/](docs/implementation-tasks/)** - Task summaries

---

## 🎨 Frontend

**Location**: [frontend/](frontend/)

### Key Files
- **[frontend/package.json](frontend/package.json)** - Dependencies & scripts
- **[frontend/src/App.tsx](frontend/src/App.tsx)** - Main app component
- **[frontend/vite.config.ts](frontend/vite.config.ts)** - Build configuration
- **[frontend/.env](frontend/.env)** - Environment variables

### Components
- **[frontend/src/components/canvas/](frontend/src/components/canvas/)** - Canvas editor
- **[frontend/src/components/ai/](frontend/src/components/ai/)** - AI features
- **[frontend/src/components/assets/](frontend/src/components/assets/)** - Asset management
- **[frontend/src/components/archive/](frontend/src/components/archive/)** - Project archive
- **[frontend/src/components/export/](frontend/src/components/export/)** - Export features
- **[frontend/src/components/pages/](frontend/src/components/pages/)** - Multi-page support
- **[frontend/src/components/ui/](frontend/src/components/ui/)** - UI components
- **[frontend/src/components/layout/](frontend/src/components/layout/)** - Layout components

### Other Frontend Code
- **[frontend/src/hooks/](frontend/src/hooks/)** - Custom React hooks
- **[frontend/src/services/](frontend/src/services/)** - API services
- **[frontend/src/types/](frontend/src/types/)** - TypeScript types
- **[frontend/src/utils/](frontend/src/utils/)** - Utility functions
- **[frontend/src/workers/](frontend/src/workers/)** - Web workers

### Frontend Tests
- **[frontend/tests/](frontend/tests/)** - E2E tests (Playwright)
- **[frontend/playwright.config.ts](frontend/playwright.config.ts)** - Test configuration

---

## ⚙️ Backend

**Location**: [backend/](backend/)

### Key Files
- **[backend/package.json](backend/package.json)** - Dependencies & scripts
- **[backend/src/index.ts](backend/src/index.ts)** - Main entry point
- **[backend/.env](backend/.env)** - Environment variables

### Backend Code
- **[backend/src/routes/](backend/src/routes/)** - API routes
- **[backend/src/controllers/](backend/src/controllers/)** - Request handlers
- **[backend/src/services/](backend/src/services/)** - Business logic
- **[backend/src/middleware/](backend/src/middleware/)** - Express middleware
- **[backend/src/config/](backend/src/config/)** - Configuration
- **[backend/src/utils/](backend/src/utils/)** - Utility functions

### Database
- **[backend/migrations/](backend/migrations/)** - Database migrations

### Backend Scripts
- **[backend/scripts/](backend/scripts/)** - Utility scripts

### Backend Tests
- **[backend/tests/](backend/tests/)** - Unit & integration tests
- **[backend/jest.config.js](backend/jest.config.js)** - Test configuration

### Backend Docs
- **[backend/SECURITY.md](backend/SECURITY.md)** - Security documentation
- **[backend/CACHING_STRATEGY.md](backend/CACHING_STRATEGY.md)** - Caching guide

---

## 🐳 Docker & DevOps

### Docker
- **[docker-compose.yml](docker-compose.yml)** - Local development services
- **[docker-compose.prod.yml](docker-compose.prod.yml)** - Production configuration
- **[frontend/Dockerfile](frontend/Dockerfile)** - Frontend Docker image
- **[backend/Dockerfile](backend/Dockerfile)** - Backend Docker image
- **[frontend/nginx.conf](frontend/nginx.conf)** - Nginx configuration

### AWS Deployment
- **[.aws/README.md](.aws/README.md)** - AWS deployment overview
- **[.aws/task-definition-backend-production.json](.aws/task-definition-backend-production.json)** - Backend ECS config
- **[.aws/task-definition-frontend-production.json](.aws/task-definition-frontend-production.json)** - Frontend ECS config
- **[.aws/task-definition-backend-staging.json](.aws/task-definition-backend-staging.json)** - Backend staging
- **[.aws/task-definition-frontend-staging.json](.aws/task-definition-frontend-staging.json)** - Frontend staging

### CI/CD
- **[.github/workflows/README.md](.github/workflows/README.md)** - CI/CD overview
- **[.github/workflows/ci.yml](.github/workflows/ci.yml)** - Continuous integration
- **[.github/workflows/cd-staging.yml](.github/workflows/cd-staging.yml)** - Staging deployment
- **[.github/workflows/cd-production.yml](.github/workflows/cd-production.yml)** - Production deployment

---

## 🛠️ Configuration Files

### Root Configuration
- **[package.json](package.json)** - Root package (monorepo)
- **[Makefile](Makefile)** - Common commands
- **[start.sh](start.sh)** - Quick start script

### Frontend Configuration
- **[frontend/vite.config.ts](frontend/vite.config.ts)** - Vite configuration
- **[frontend/tailwind.config.js](frontend/tailwind.config.js)** - Tailwind CSS
- **[frontend/tsconfig.json](frontend/tsconfig.json)** - TypeScript config
- **[frontend/playwright.config.ts](frontend/playwright.config.ts)** - Playwright config
- **[frontend/.env](frontend/.env)** - Environment variables

### Backend Configuration
- **[backend/tsconfig.json](backend/tsconfig.json)** - TypeScript config
- **[backend/jest.config.js](backend/jest.config.js)** - Jest config
- **[backend/.env](backend/.env)** - Environment variables

---

## 📋 Design & Specs

**Location**: [.kiro/specs/ai-scrapbook-builder/](.kiro/specs/ai-scrapbook-builder/)

- **[design.md](.kiro/specs/ai-scrapbook-builder/design.md)** - System design
- **[requirements.md](.kiro/specs/ai-scrapbook-builder/requirements.md)** - Requirements
- **[tasks.md](.kiro/specs/ai-scrapbook-builder/tasks.md)** - Task list

---

## 🎯 Find by Purpose

### I want to...

#### 🚀 Run the app
- [start.sh](start.sh)
- [docs/START_HERE.md](docs/START_HERE.md)
- [docs/setup/GET_STARTED.md](docs/setup/GET_STARTED.md)

#### 🌐 Deploy to production
- [docs/deployment/DEPLOYMENT_QUICK_GUIDE.md](docs/deployment/DEPLOYMENT_QUICK_GUIDE.md)
- [docs/deployment/DEPLOYMENT.md](docs/deployment/DEPLOYMENT.md)
- [.aws/](.aws/)

#### 📖 Learn how to use the app
- [docs/guides/QUICK_START_GUIDE.md](docs/guides/QUICK_START_GUIDE.md)
- [docs/guides/FEATURE_SHOWCASE.md](docs/guides/FEATURE_SHOWCASE.md)
- [docs/guides/DEMO_SCRIPT.md](docs/guides/DEMO_SCRIPT.md)

#### 🔌 Understand the API
- [docs/reference/API_DOCUMENTATION.md](docs/reference/API_DOCUMENTATION.md)
- [backend/src/routes/](backend/src/routes/)

#### 🏗️ Understand the architecture
- [docs/architecture/PROJECT_SUMMARY.md](docs/architecture/PROJECT_SUMMARY.md)
- [docs/architecture/PROJECT_STRUCTURE.md](docs/architecture/PROJECT_STRUCTURE.md)
- [docs/DIRECTORY_STRUCTURE.md](docs/DIRECTORY_STRUCTURE.md)

#### ⚡ Quick command reference
- [docs/reference/QUICK_REFERENCE.md](docs/reference/QUICK_REFERENCE.md)
- [Makefile](Makefile)

#### 🧪 Run tests
- [docs/guides/TEST_GUIDE.md](docs/guides/TEST_GUIDE.md)
- [frontend/tests/](frontend/tests/)
- [backend/tests/](backend/tests/)

#### 🐛 Troubleshoot
- [docs/setup/GET_STARTED.md](docs/setup/GET_STARTED.md#troubleshooting)
- [docs/reference/QUICK_REFERENCE.md](docs/reference/QUICK_REFERENCE.md#troubleshooting)

#### 🎨 Add a feature
- [frontend/src/components/](frontend/src/components/)
- [backend/src/](backend/src/)
- [docs/architecture/PROJECT_STRUCTURE.md](docs/architecture/PROJECT_STRUCTURE.md)

#### 🔒 Security
- [backend/SECURITY.md](backend/SECURITY.md)
- [backend/SECURITY_QUICK_REFERENCE.md](backend/SECURITY_QUICK_REFERENCE.md)

#### ⚡ Performance
- [frontend/BUNDLE_OPTIMIZATION.md](frontend/BUNDLE_OPTIMIZATION.md)
- [backend/CACHING_STRATEGY.md](backend/CACHING_STRATEGY.md)

---

## 📊 Project Statistics

### Files
- **Total Files**: 150+
- **Documentation**: 30+
- **Frontend Components**: 50+
- **Backend Services**: 10+
- **Tests**: 10+

### Lines of Code
- **Frontend**: ~8,000 lines
- **Backend**: ~5,000 lines
- **Tests**: ~2,000 lines
- **Total**: ~15,000 lines (excluding node_modules)

### Documentation
- **Setup Guides**: 4
- **Deployment Guides**: 2
- **User Guides**: 6
- **Reference Docs**: 3
- **Architecture Docs**: 3
- **Task Summaries**: 14

---

## 🔍 Search Tips

### By File Type
```bash
# Find all TypeScript files
find . -name "*.ts" -o -name "*.tsx" | grep -v node_modules

# Find all documentation
find . -name "*.md" | grep -v node_modules

# Find all configuration files
find . -name "*.json" -o -name "*.yml" -o -name "*.yaml" | grep -v node_modules
```

### By Feature
```bash
# Canvas-related files
find . -path "*/canvas/*" | grep -v node_modules

# AI-related files
find . -path "*/ai/*" | grep -v node_modules

# Test files
find . -name "*.spec.ts" -o -name "*.test.ts" | grep -v node_modules
```

---

## 🎓 Learning Path

### Beginner (1-2 hours)
1. [docs/START_HERE.md](docs/START_HERE.md)
2. [docs/setup/GET_STARTED.md](docs/setup/GET_STARTED.md)
3. [docs/guides/QUICK_START_GUIDE.md](docs/guides/QUICK_START_GUIDE.md)
4. [docs/guides/FEATURE_SHOWCASE.md](docs/guides/FEATURE_SHOWCASE.md)

### Developer (2-4 hours)
1. [docs/architecture/PROJECT_SUMMARY.md](docs/architecture/PROJECT_SUMMARY.md)
2. [docs/setup/LOCAL_SETUP_GUIDE.md](docs/setup/LOCAL_SETUP_GUIDE.md)
3. [docs/architecture/PROJECT_STRUCTURE.md](docs/architecture/PROJECT_STRUCTURE.md)
4. [docs/DIRECTORY_STRUCTURE.md](docs/DIRECTORY_STRUCTURE.md)
5. [docs/reference/API_DOCUMENTATION.md](docs/reference/API_DOCUMENTATION.md)
6. Explore [frontend/src/](frontend/src/) and [backend/src/](backend/src/)

### DevOps (2-3 hours)
1. [docs/deployment/DEPLOYMENT_QUICK_GUIDE.md](docs/deployment/DEPLOYMENT_QUICK_GUIDE.md)
2. [docs/deployment/DEPLOYMENT.md](docs/deployment/DEPLOYMENT.md)
3. [.aws/README.md](.aws/README.md)
4. [.github/workflows/README.md](.github/workflows/README.md)
5. [backend/SECURITY.md](backend/SECURITY.md)

---

## 🆘 Getting Help

### Quick Help
- [docs/reference/QUICK_REFERENCE.md](docs/reference/QUICK_REFERENCE.md)
- [start.sh](start.sh) - Interactive helper

### Detailed Help
- [docs/setup/GET_STARTED.md](docs/setup/GET_STARTED.md)
- [docs/README.md](docs/README.md)

### Visual Help
- [docs/setup/SETUP_FLOWCHART.md](docs/setup/SETUP_FLOWCHART.md)
- [docs/DIRECTORY_STRUCTURE.md](docs/DIRECTORY_STRUCTURE.md)

---

## 📞 Support

- **Documentation Issues**: Check [docs/](docs/)
- **Setup Issues**: See [docs/setup/GET_STARTED.md](docs/setup/GET_STARTED.md)
- **Deployment Issues**: See [docs/deployment/](docs/deployment/)
- **Code Issues**: Check component-specific docs

---

**Ready to start?** → [docs/START_HERE.md](docs/START_HERE.md)

**Need quick reference?** → [docs/reference/QUICK_REFERENCE.md](docs/reference/QUICK_REFERENCE.md)

**Want full index?** → [docs/reference/DOCUMENTATION_INDEX.md](docs/reference/DOCUMENTATION_INDEX.md)

---

**Last Updated**: November 2024  
**Version**: 1.0.0  
**Status**: Production Ready ✅
