# 📁 Complete Directory Structure

Visual guide to the entire project structure.

---

## 🌳 Project Root

```
ai-scrapbook-builder/
│
├── 📄 README.md                     # Main project documentation
├── 📄 package.json                  # Root package (monorepo)
├── 🔧 start.sh                      # Quick start script
├── 🐳 docker-compose.yml            # Local development services
├── 🐳 docker-compose.prod.yml       # Production configuration
├── 🛠️ Makefile                      # Common commands
│
├── 📚 docs/                         # All documentation (organized)
│   ├── 📄 README.md                 # Documentation index
│   ├── ⭐ START_HERE.md             # Quick start (5 min)
│   │
│   ├── 🛠️ setup/                    # Setup & Installation
│   │   ├── GET_STARTED.md
│   │   ├── LOCAL_SETUP_GUIDE.md
│   │   ├── SETUP.md
│   │   └── SETUP_FLOWCHART.md
│   │
│   ├── 🚀 deployment/               # Deployment Guides
│   │   ├── DEPLOYMENT_QUICK_GUIDE.md
│   │   └── DEPLOYMENT.md
│   │
│   ├── 📖 guides/                   # User & Feature Guides
│   │   ├── QUICK_START_GUIDE.md
│   │   ├── DEMO_SCRIPT.md
│   │   ├── DEMO_README.md
│   │   ├── FEATURE_SHOWCASE.md
│   │   ├── TEST_GUIDE.md
│   │   └── AI_LAYOUT_GENERATOR_GUIDE.md
│   │
│   ├── 📋 reference/                # Reference Documentation
│   │   ├── QUICK_REFERENCE.md
│   │   ├── API_DOCUMENTATION.md
│   │   └── DOCUMENTATION_INDEX.md
│   │
│   ├── 🏗️ architecture/             # Architecture & Design
│   │   ├── PROJECT_SUMMARY.md
│   │   ├── PROJECT_STRUCTURE.md
│   │   └── ROUTING_SETUP_NOTE.md
│   │
│   └── ✅ implementation-tasks/     # Task Summaries
│       ├── TASK_16_IMPLEMENTATION_SUMMARY.md
│       ├── TASK_18_IMPLEMENTATION_SUMMARY.md
│       └── ... (14 task files)
│
├── 🎨 frontend/                     # React Frontend Application
│   ├── 📄 package.json
│   ├── 🔧 vite.config.ts
│   ├── 🔧 tailwind.config.js
│   ├── 🔧 tsconfig.json
│   ├── 🐳 Dockerfile
│   ├── 🌐 nginx.conf
│   ├── 📄 .env
│   ├── 📄 .env.example
│   │
│   ├── 📂 src/
│   │   ├── 📄 App.tsx              # Main app component
│   │   ├── 📄 index.css            # Global styles
│   │   │
│   │   ├── 🎨 components/          # React Components
│   │   │   ├── canvas/             # Canvas editor
│   │   │   │   ├── CanvasEditor.tsx
│   │   │   │   ├── CanvasElement.tsx
│   │   │   │   ├── TransformControls.tsx
│   │   │   │   ├── FilterPanel.tsx
│   │   │   │   ├── StyleEditor.tsx
│   │   │   │   ├── CropPanel.tsx
│   │   │   │   ├── DrawingTools.tsx
│   │   │   │   ├── DrawingToolbar.tsx
│   │   │   │   ├── AnimatedElement.tsx
│   │   │   │   ├── AnimationControls.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── ai/                 # AI Features
│   │   │   │   ├── AIPanel.tsx
│   │   │   │   ├── LayoutGenerator.tsx
│   │   │   │   ├── CaptionWriter.tsx
│   │   │   │   ├── StickerGenerator.tsx
│   │   │   │   ├── SuggestionsPanel.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── assets/             # Asset Management
│   │   │   │   ├── AssetManager.tsx
│   │   │   │   ├── AssetLibrary.tsx
│   │   │   │   ├── AssetUpload.tsx
│   │   │   │   ├── AssetDetailModal.tsx
│   │   │   │   ├── index.ts
│   │   │   │   └── ASSET_MANAGER_INTEGRATION.md
│   │   │   │
│   │   │   ├── archive/            # Project Archive
│   │   │   │   ├── ProjectArchive.tsx
│   │   │   │   ├── ProjectGrid.tsx
│   │   │   │   ├── ProjectCard.tsx
│   │   │   │   ├── FilterBar.tsx
│   │   │   │   ├── ProjectPreviewModal.tsx
│   │   │   │   ├── RenameProjectModal.tsx
│   │   │   │   ├── DeleteProjectModal.tsx
│   │   │   │   ├── DuplicateProjectModal.tsx
│   │   │   │   ├── ShareProjectModal.tsx
│   │   │   │   ├── index.ts
│   │   │   │   └── ARCHIVE_USAGE_EXAMPLE.md
│   │   │   │
│   │   │   ├── export/             # Export Features
│   │   │   │   ├── ExportModal.tsx
│   │   │   │   └── EXPORT_USAGE_EXAMPLE.md
│   │   │   │
│   │   │   ├── pages/              # Multi-page Support
│   │   │   │   ├── PageThumbnailSidebar.tsx
│   │   │   │   ├── PageThumbnail.tsx
│   │   │   │   ├── PageNavigation.tsx
│   │   │   │   └── PageOperations.tsx
│   │   │   │
│   │   │   ├── shared/             # Shared Components
│   │   │   │   └── SharedProjectView.tsx
│   │   │   │
│   │   │   ├── ui/                 # UI Components
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Textarea.tsx
│   │   │   │   ├── Skeleton.tsx
│   │   │   │   ├── Toast.tsx
│   │   │   │   ├── SimpleToast.tsx
│   │   │   │   ├── Tooltip.tsx
│   │   │   │   ├── LoadingSpinner.tsx
│   │   │   │   ├── ProgressBar.tsx
│   │   │   │   ├── StatusBadge.tsx
│   │   │   │   ├── GlassPanel.tsx
│   │   │   │   ├── index.ts
│   │   │   │   └── UI_COMPONENTS_REFERENCE.md
│   │   │   │
│   │   │   └── layout/             # Layout Components
│   │   │       ├── MainLayout.tsx
│   │   │       ├── Sidebar.tsx
│   │   │       └── Toolbar.tsx
│   │   │
│   │   ├── 🪝 hooks/               # Custom React Hooks
│   │   │   ├── useCanvasDragDrop.ts
│   │   │   ├── useAssetDragToCanvas.ts
│   │   │   ├── useLayoutApplication.ts
│   │   │   ├── useImageWorker.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── 🔧 services/            # API Services
│   │   │   └── suggestionEngine.ts
│   │   │
│   │   ├── 📝 types/               # TypeScript Types
│   │   │   └── project.ts
│   │   │
│   │   ├── 🛠️ utils/               # Utility Functions
│   │   │   ├── mockData.ts
│   │   │   ├── exportCanvas.ts
│   │   │   ├── canvasOptimization.ts
│   │   │   └── animationEngine.ts
│   │   │
│   │   └── 👷 workers/             # Web Workers
│   │       └── imageProcessor.worker.ts
│   │
│   ├── 🧪 tests/                   # Frontend Tests
│   │   ├── setup.ts
│   │   └── e2e/                    # E2E Tests (Playwright)
│   │       ├── user-flow.spec.ts
│   │       ├── ai-features.spec.ts
│   │       ├── autosave-sync.spec.ts
│   │       ├── version-history.spec.ts
│   │       ├── sharing.spec.ts
│   │       ├── cross-browser.spec.ts
│   │       └── performance.spec.ts
│   │
│   └── 📚 docs/                    # Frontend-specific docs
│       ├── BUNDLE_OPTIMIZATION.md
│       ├── FILTERS_AND_EFFECTS_GUIDE.md
│       └── TASK_*_IMPLEMENTATION_SUMMARY.md
│
├── ⚙️ backend/                      # Node.js Backend API
│   ├── 📄 package.json
│   ├── 🔧 tsconfig.json
│   ├── 🐳 Dockerfile
│   ├── 🐳 .dockerignore
│   ├── 📄 .env
│   ├── 📄 .env.example
│   ├── 🧪 jest.config.js
│   │
│   ├── 📂 src/
│   │   ├── 📄 index.ts             # Main entry point
│   │   │
│   │   ├── 🛣️ routes/              # API Routes
│   │   │   ├── ai.routes.ts
│   │   │   ├── export.routes.ts
│   │   │   └── share.routes.ts
│   │   │
│   │   ├── 🎮 controllers/         # Request Handlers
│   │   │   ├── ai.controller.ts
│   │   │   ├── export.controller.ts
│   │   │   └── share.controller.ts
│   │   │
│   │   ├── 🔧 services/            # Business Logic
│   │   │   ├── ai.service.ts
│   │   │   ├── export.service.ts
│   │   │   ├── share.service.ts
│   │   │   └── project.service.ts
│   │   │
│   │   ├── 🛡️ middleware/          # Express Middleware
│   │   │   ├── security.middleware.ts
│   │   │   └── etag.middleware.ts
│   │   │
│   │   ├── ⚙️ config/              # Configuration
│   │   │   └── cors.config.ts
│   │   │
│   │   └── 🛠️ utils/               # Utility Functions
│   │       └── s3.util.ts
│   │
│   ├── 🗄️ migrations/              # Database Migrations
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_add_sharing.sql
│   │   └── 003_sample_projects.sql
│   │
│   ├── 📜 scripts/                 # Utility Scripts
│   │   ├── configure-s3-security.ts
│   │   └── generate-sample-projects.ts
│   │
│   ├── 🧪 tests/                   # Backend Tests
│   │   ├── setup.ts
│   │   ├── integration/            # Integration Tests
│   │   │   └── api.test.ts
│   │   └── performance/            # Load Tests
│   │       ├── load-test.yml
│   │       └── load-test-processor.js
│   │
│   └── 📚 docs/                    # Backend-specific docs
│       ├── SECURITY.md
│       ├── SECURITY_QUICK_REFERENCE.md
│       ├── SECURITY_MIGRATION_GUIDE.md
│       └── CACHING_STRATEGY.md
│
├── ☁️ .aws/                         # AWS Deployment Configs
│   ├── 📄 README.md
│   ├── task-definition-backend-production.json
│   ├── task-definition-backend-staging.json
│   ├── task-definition-frontend-production.json
│   └── task-definition-frontend-staging.json
│
├── 🔄 .github/                      # GitHub Configuration
│   └── workflows/                  # CI/CD Pipelines
│       ├── 📄 README.md
│       ├── ci.yml                  # Continuous Integration
│       ├── cd-staging.yml          # Staging Deployment
│       └── cd-production.yml       # Production Deployment
│
├── 📋 .kiro/                        # Kiro AI Specs
│   ├── specs/
│   │   └── ai-scrapbook-builder/
│   │       ├── design.md           # System design
│   │       ├── requirements.md     # Requirements
│   │       └── tasks.md            # Task list
│   └── settings/
│
└── 🗑️ node_modules/                # Dependencies (gitignored)
```

---

## 📊 File Count by Category

### Documentation (docs/)
- **Setup Guides**: 4 files
- **Deployment Guides**: 2 files
- **User Guides**: 6 files
- **Reference Docs**: 3 files
- **Architecture Docs**: 3 files
- **Implementation Tasks**: 14 files
- **Total**: 32+ documentation files

### Frontend (frontend/)
- **Components**: 50+ files
- **Hooks**: 5+ files
- **Services**: 2+ files
- **Utils**: 4+ files
- **Tests**: 7+ files
- **Total**: 70+ frontend files

### Backend (backend/)
- **Routes**: 3+ files
- **Controllers**: 3+ files
- **Services**: 4+ files
- **Middleware**: 2+ files
- **Migrations**: 3+ files
- **Tests**: 3+ files
- **Total**: 20+ backend files

### Configuration
- **Docker**: 4 files
- **CI/CD**: 4 files
- **AWS**: 5 files
- **Total**: 13+ config files

---

## 🎯 Key Directories Explained

### `/docs` - Documentation Hub
All project documentation organized by category. Start here for any information.

### `/frontend` - React Application
Complete frontend application with components, hooks, and utilities.

### `/backend` - Express API
RESTful API with routes, controllers, services, and middleware.

### `/.aws` - AWS Configuration
Deployment configurations for AWS ECS, including task definitions.

### `/.github/workflows` - CI/CD
Automated workflows for testing, building, and deploying.

### `/.kiro/specs` - Design Specs
System design, requirements, and implementation tasks.

---

## 🔍 Finding Files

### By Feature

**Canvas Editor**
- `frontend/src/components/canvas/`
- `frontend/src/hooks/useCanvasDragDrop.ts`
- `frontend/src/utils/canvasOptimization.ts`

**AI Features**
- `frontend/src/components/ai/`
- `backend/src/services/ai.service.ts`
- `backend/src/routes/ai.routes.ts`

**Asset Management**
- `frontend/src/components/assets/`
- `backend/src/utils/s3.util.ts`

**Export Features**
- `frontend/src/components/export/`
- `backend/src/services/export.service.ts`
- `frontend/src/utils/exportCanvas.ts`

**Project Archive**
- `frontend/src/components/archive/`
- `backend/src/services/project.service.ts`

**Multi-page Support**
- `frontend/src/components/pages/`

**Sharing**
- `frontend/src/components/shared/`
- `backend/src/services/share.service.ts`

### By Technology

**React Components**
- `frontend/src/components/`

**TypeScript Types**
- `frontend/src/types/`
- `backend/src/` (inline types)

**API Routes**
- `backend/src/routes/`

**Database**
- `backend/migrations/`

**Tests**
- `frontend/tests/`
- `backend/tests/`

**Docker**
- `docker-compose.yml`
- `docker-compose.prod.yml`
- `frontend/Dockerfile`
- `backend/Dockerfile`

---

## 📝 File Naming Conventions

### Components
- PascalCase: `CanvasEditor.tsx`
- Index files: `index.ts`

### Utilities
- camelCase: `exportCanvas.ts`
- Descriptive names: `canvasOptimization.ts`

### Documentation
- SCREAMING_SNAKE_CASE: `README.md`
- Descriptive: `QUICK_START_GUIDE.md`

### Configuration
- lowercase: `package.json`
- Dotfiles: `.env`, `.dockerignore`

### Tests
- Suffix: `.spec.ts`, `.test.ts`

---

## 🎨 Color Legend

- 📄 Documentation files
- 🔧 Configuration files
- 🐳 Docker files
- 📂 Directories
- 🎨 Frontend code
- ⚙️ Backend code
- 🧪 Test files
- 🛠️ Utility files
- 📚 Documentation directories
- ☁️ Cloud configuration
- 🔄 CI/CD files

---

## 🚀 Quick Navigation

### Want to...

**Run the app?**
→ `start.sh` or `docs/START_HERE.md`

**Understand the code?**
→ `docs/architecture/PROJECT_STRUCTURE.md`

**Deploy?**
→ `docs/deployment/DEPLOYMENT_QUICK_GUIDE.md`

**Add a feature?**
→ `frontend/src/components/` or `backend/src/`

**Write tests?**
→ `frontend/tests/` or `backend/tests/`

**Configure deployment?**
→ `.aws/` or `.github/workflows/`

---

**Total Project Size**: 150+ files across all directories

**Lines of Code**: ~15,000+ (excluding node_modules)

**Documentation**: 30+ comprehensive guides

**Last Updated**: November 2024
