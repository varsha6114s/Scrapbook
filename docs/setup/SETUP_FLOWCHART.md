# 🔄 Setup Flowchart

Visual guide to getting started.

---

## 📊 Setup Process

```
┌─────────────────────────────────────────────────────────────┐
│                    START HERE                               │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  Docker Installed?   │
              └──────────┬───────────┘
                         │
                    ┌────┴────┐
                    │         │
                   YES       NO
                    │         │
                    │         ▼
                    │    ┌─────────────────────────┐
                    │    │ Install Docker Desktop  │
                    │    │ brew install --cask     │
                    │    │ docker                  │
                    │    └──────────┬──────────────┘
                    │               │
                    │               ▼
                    │    ┌─────────────────────────┐
                    │    │ Start Docker Desktop    │
                    │    │ (Wait for whale icon)   │
                    │    └──────────┬──────────────┘
                    │               │
                    └───────┬───────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Run ./start.sh     │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │  Choose Option 1     │
                 │  (Start everything)  │
                 └──────────┬───────────┘
                            │
                            ▼
              ┌─────────────────────────────┐
              │  Script automatically:      │
              │  1. Starts PostgreSQL       │
              │  2. Starts Redis            │
              │  3. Runs migrations         │
              │  4. Starts backend (3001)   │
              │  5. Starts frontend (5173)  │
              └─────────────┬───────────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │  Open Browser        │
                 │  localhost:5173      │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   SUCCESS! 🎉        │
                 │   Start creating!    │
                 └──────────────────────┘
```

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        YOUR BROWSER                         │
│                    http://localhost:5173                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTP Requests
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                         │
│                    Port: 5173                               │
│  - Canvas Editor (Konva.js)                                 │
│  - AI Tools UI                                              │
│  - Asset Management                                         │
│  - Export Features                                          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ REST API
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  BACKEND (Express)                          │
│                    Port: 3001                               │
│  - API Routes                                               │
│  - AI Integration (OpenAI)                                  │
│  - File Processing                                          │
│  - Authentication                                           │
└────────┬───────────┬──────────────┬─────────────────────────┘
         │           │              │
         │           │              │
         ▼           ▼              ▼
    ┌────────┐  ┌────────┐    ┌─────────┐
    │Postgres│  │ Redis  │    │  AWS S3 │
    │  5432  │  │  6379  │    │(Optional)│
    │        │  │        │    │         │
    │Database│  │ Cache  │    │ Storage │
    └────────┘  └────────┘    └─────────┘
         │           │
         │           │
         ▼           ▼
    ┌─────────────────────┐
    │   Docker Compose    │
    │  (Local Services)   │
    └─────────────────────┘
```

---

## 🔄 Development Workflow

```
┌─────────────────────────────────────────────────────────────┐
│                    DAILY WORKFLOW                           │
└─────────────────────────────────────────────────────────────┘

    Morning                    Development                Evening
       │                           │                         │
       ▼                           ▼                         ▼
┌──────────────┐          ┌──────────────┐          ┌──────────────┐
│ ./start.sh   │          │ Make changes │          │   Ctrl+C     │
│ (Option 1)   │──────────▶│ Auto-reload  │──────────▶│ Stop servers │
└──────────────┘          │ Test features│          └──────────────┘
       │                  └──────────────┘                   │
       │                                                      │
       ▼                                                      ▼
┌──────────────┐                                    ┌──────────────┐
│ Services     │                                    │ docker       │
│ start        │                                    │ compose down │
│ (Postgres,   │                                    │ (Optional)   │
│  Redis)      │                                    └──────────────┘
└──────────────┘
       │
       ▼
┌──────────────┐
│ Migrations   │
│ run          │
└──────────────┘
       │
       ▼
┌──────────────┐
│ Dev servers  │
│ start        │
│ (Frontend +  │
│  Backend)    │
└──────────────┘
       │
       ▼
┌──────────────┐
│ Open browser │
│ localhost:   │
│ 5173         │
└──────────────┘
```

---

## 🎯 Feature Flow

```
┌─────────────────────────────────────────────────────────────┐
│              CREATING A SCRAPBOOK                           │
└─────────────────────────────────────────────────────────────┘

    User Action              System Response           Result
         │                          │                     │
         ▼                          ▼                     ▼
┌──────────────┐          ┌──────────────┐      ┌──────────────┐
│ Click "New   │          │ Create       │      │ Empty canvas │
│ Project"     │──────────▶│ project in   │──────▶│ opens        │
└──────────────┘          │ database     │      └──────────────┘
         │                └──────────────┘              │
         ▼                                              ▼
┌──────────────┐          ┌──────────────┐      ┌──────────────┐
│ Upload       │          │ Process &    │      │ Photos in    │
│ photos       │──────────▶│ store in S3  │──────▶│ asset library│
└──────────────┘          │ or local     │      └──────────────┘
         │                └──────────────┘              │
         ▼                                              ▼
┌──────────────┐          ┌──────────────┐      ┌──────────────┐
│ Click "AI    │          │ Call OpenAI  │      │ Layout       │
│ Layout"      │──────────▶│ API          │──────▶│ suggestions  │
└──────────────┘          │ Generate     │      │ displayed    │
         │                │ layouts      │      └──────────────┘
         │                └──────────────┘              │
         ▼                                              ▼
┌──────────────┐          ┌──────────────┐      ┌──────────────┐
│ Select       │          │ Apply layout │      │ Photos       │
│ layout       │──────────▶│ to canvas    │──────▶│ arranged     │
└──────────────┘          └──────────────┘      └──────────────┘
         │                                              │
         ▼                                              ▼
┌──────────────┐          ┌──────────────┐      ┌──────────────┐
│ Customize    │          │ Auto-save    │      │ Changes      │
│ elements     │──────────▶│ every 3s     │──────▶│ saved        │
└──────────────┘          └──────────────┘      └──────────────┘
         │                                              │
         ▼                                              ▼
┌──────────────┐          ┌──────────────┐      ┌──────────────┐
│ Click        │          │ Generate PDF │      │ Download     │
│ "Export"     │──────────▶│ or PNG       │──────▶│ file         │
└──────────────┘          └──────────────┘      └──────────────┘
```

---

## 🔌 API Request Flow

```
┌─────────────────────────────────────────────────────────────┐
│                  API REQUEST FLOW                           │
└─────────────────────────────────────────────────────────────┘

Frontend                Backend              Database/Services
   │                       │                         │
   │  POST /api/projects   │                         │
   ├──────────────────────▶│                         │
   │                       │  Validate JWT           │
   │                       ├─────────────────┐       │
   │                       │                 │       │
   │                       │◀────────────────┘       │
   │                       │                         │
   │                       │  Check rate limit       │
   │                       ├─────────────────────────▶│
   │                       │                         │ Redis
   │                       │◀─────────────────────────┤
   │                       │                         │
   │                       │  Validate input         │
   │                       ├─────────────────┐       │
   │                       │                 │       │
   │                       │◀────────────────┘       │
   │                       │                         │
   │                       │  Create project         │
   │                       ├─────────────────────────▶│
   │                       │                         │ PostgreSQL
   │                       │◀─────────────────────────┤
   │                       │                         │
   │  Response (201)       │                         │
   │◀──────────────────────┤                         │
   │                       │                         │
   │  Update UI            │                         │
   ├──────────────┐        │                         │
   │              │        │                         │
   │◀─────────────┘        │                         │
   │                       │                         │
```

---

## 🚀 Deployment Flow

```
┌─────────────────────────────────────────────────────────────┐
│                  DEPLOYMENT OPTIONS                         │
└─────────────────────────────────────────────────────────────┘

Local Development          Simple VPS           AWS Production
       │                       │                       │
       ▼                       ▼                       ▼
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│ Docker       │      │ Docker       │      │ AWS ECS      │
│ Compose      │      │ Compose      │      │ (Fargate)    │
│              │      │ + Nginx      │      │              │
│ - Postgres   │      │ + SSL        │      │ - Frontend   │
│ - Redis      │      │              │      │ - Backend    │
│ - Local dev  │      │ - Postgres   │      └──────┬───────┘
└──────────────┘      │ - Redis      │             │
                      │ - Frontend   │             ▼
                      │ - Backend    │      ┌──────────────┐
                      └──────────────┘      │ AWS RDS      │
                                            │ (Postgres)   │
                                            └──────────────┘
                                                   │
                                                   ▼
                                            ┌──────────────┐
                                            │ ElastiCache  │
                                            │ (Redis)      │
                                            └──────────────┘
                                                   │
                                                   ▼
                                            ┌──────────────┐
                                            │ S3 Bucket    │
                                            │ (Assets)     │
                                            └──────────────┘
                                                   │
                                                   ▼
                                            ┌──────────────┐
                                            │ CloudFront   │
                                            │ (CDN)        │
                                            └──────────────┘
```

---

## 📊 Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    DATA FLOW                                │
└─────────────────────────────────────────────────────────────┘

User uploads photo
       │
       ▼
┌──────────────┐
│ Frontend     │
│ - Validate   │
│ - Compress   │
│ - Preview    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Backend      │
│ - Validate   │
│ - Process    │
│   (Sharp)    │
└──────┬───────┘
       │
       ├─────────────────┐
       │                 │
       ▼                 ▼
┌──────────────┐  ┌──────────────┐
│ S3 Storage   │  │ Database     │
│ - Original   │  │ - Metadata   │
│ - Thumbnail  │  │ - URL        │
│ - Optimized  │  │ - User ID    │
└──────┬───────┘  └──────┬───────┘
       │                 │
       └────────┬────────┘
                │
                ▼
         ┌──────────────┐
         │ Redis Cache  │
         │ - URL cache  │
         │ - Metadata   │
         └──────┬───────┘
                │
                ▼
         ┌──────────────┐
         │ Frontend     │
         │ - Display    │
         │ - Canvas     │
         └──────────────┘
```

---

## 🎯 Quick Decision Tree

```
Need to...

├─ Run locally?
│  └─ ./start.sh → Option 1
│
├─ Deploy quickly?
│  ├─ Have AWS? → AWS ECS
│  ├─ Have VPS? → Docker Compose
│  ├─ Want easy? → Heroku
│  └─ Want modern? → Vercel + Railway
│
├─ Debug issue?
│  ├─ Check logs → docker compose logs -f
│  ├─ Reset DB → ./start.sh → Option 7
│  └─ Clean install → rm -rf node_modules && npm install
│
├─ Add feature?
│  ├─ Frontend → frontend/src/components/
│  ├─ Backend → backend/src/routes/
│  └─ Database → backend/migrations/
│
└─ Learn more?
   ├─ Setup → GET_STARTED.md
   ├─ API → API_DOCUMENTATION.md
   ├─ Deploy → DEPLOYMENT_QUICK_GUIDE.md
   └─ Quick ref → QUICK_REFERENCE.md
```

---

**Visual learner?** These diagrams show the complete flow!

**Ready to start?** Run `./start.sh` and choose option 1!
