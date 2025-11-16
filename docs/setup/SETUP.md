# Setup Guide

This document provides detailed instructions for setting up the AI-Powered Scrapbook Builder development environment.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 20.x or higher ([Download](https://nodejs.org/))
- **npm** 10.x or higher (comes with Node.js)
- **Docker Desktop** ([Download](https://www.docker.com/products/docker-desktop/))
- **Git** ([Download](https://git-scm.com/))

## Project Structure

```
ai-scrapbook-builder/
├── frontend/              # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── contexts/     # React contexts
│   │   ├── hooks/        # Custom hooks
│   │   ├── services/     # API services
│   │   ├── types/        # TypeScript types
│   │   └── utils/        # Utility functions
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── backend/              # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── routes/       # API routes
│   │   ├── controllers/  # Request handlers
│   │   ├── services/     # Business logic
│   │   ├── middleware/   # Express middleware
│   │   ├── models/       # Data models
│   │   ├── config/       # Configuration
│   │   └── utils/        # Utility functions
│   ├── migrations/       # Database migrations
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml    # Local services (PostgreSQL, Redis)
├── package.json          # Root package.json (monorepo)
└── README.md
```

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ai-scrapbook-builder
```

### 2. Install Dependencies

Install all dependencies for both frontend and backend:

```bash
npm install
```

This will install:
- Root dependencies (concurrently for running multiple processes)
- Frontend dependencies (React, Konva, Framer Motion, etc.)
- Backend dependencies (Express, PostgreSQL, Redis clients, etc.)

### 3. Configure Environment Variables

#### Frontend Environment

```bash
cp frontend/.env.example frontend/.env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:3001
VITE_ENABLE_AI_FEATURES=true
VITE_ENABLE_EXPORT=true
VITE_ENV=development
```

#### Backend Environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and configure:
- Database credentials
- Redis connection
- JWT secrets (generate secure random strings)
- AWS S3 credentials (if using cloud storage)
- OpenAI API key (for AI features)

**Important:** Never commit `.env` files to version control!

### 4. Start Docker Services

Start PostgreSQL and Redis:

```bash
docker-compose up -d
```

Verify services are running:

```bash
docker-compose ps
```

You should see:
- `scrapbook-postgres` on port 5432
- `scrapbook-redis` on port 6379

### 5. Run Database Migrations

Once the database is running, apply migrations:

```bash
# This will be implemented in task 2.2
npm run migrate --workspace=backend
```

### 6. Start Development Servers

Start both frontend and backend:

```bash
npm run dev
```

Or start them separately:

```bash
# Terminal 1 - Frontend
npm run dev:frontend

# Terminal 2 - Backend
npm run dev:backend
```

The application will be available at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001
- **API Health Check:** http://localhost:3001/health

## Verification

### Check TypeScript Compilation

Frontend:
```bash
cd frontend
npx tsc -b --noEmit
```

Backend:
```bash
cd backend
npx tsc --noEmit
```

### Check Code Quality

Run ESLint:
```bash
# Frontend
npm run lint --workspace=frontend

# Backend
npm run lint --workspace=backend
```

Run Prettier:
```bash
# Frontend
npm run format --workspace=frontend

# Backend
npm run format --workspace=backend
```

### Check Database Connection

```bash
# Connect to PostgreSQL
docker exec -it scrapbook-postgres psql -U postgres -d scrapbook_db

# Inside psql:
\dt  # List tables
\q   # Quit
```

### Check Redis Connection

```bash
# Connect to Redis
docker exec -it scrapbook-redis redis-cli

# Inside redis-cli:
PING  # Should return PONG
exit
```

## Troubleshooting

### Port Already in Use

If ports 5173, 3001, 5432, or 6379 are already in use:

1. Find the process using the port:
   ```bash
   lsof -i :5173  # or :3001, :5432, :6379
   ```

2. Kill the process or change the port in configuration files

### Docker Services Won't Start

1. Check Docker Desktop is running
2. Check for port conflicts
3. View logs:
   ```bash
   docker-compose logs
   ```

### Dependencies Installation Fails

1. Clear npm cache:
   ```bash
   npm cache clean --force
   ```

2. Delete node_modules and reinstall:
   ```bash
   rm -rf node_modules frontend/node_modules backend/node_modules
   npm install
   ```

### TypeScript Errors

1. Ensure you're using Node.js 20.x or higher
2. Delete TypeScript build info:
   ```bash
   find . -name "*.tsbuildinfo" -delete
   ```

## Development Workflow

### Making Changes

1. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes
3. Run linting and formatting:
   ```bash
   npm run lint
   npm run format
   ```

4. Commit your changes:
   ```bash
   git add .
   git commit -m "Description of changes"
   ```

### Testing

```bash
# Run all tests
npm test

# Run frontend tests
npm test --workspace=frontend

# Run backend tests
npm test --workspace=backend
```

## Additional Resources

- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Konva.js Documentation](https://konvajs.org/docs/)
- [Express Documentation](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/docs/)

## Next Steps

After completing the setup:

1. Review the [Design Document](.kiro/specs/ai-scrapbook-builder/design.md)
2. Review the [Requirements](.kiro/specs/ai-scrapbook-builder/requirements.md)
3. Check the [Task List](.kiro/specs/ai-scrapbook-builder/tasks.md)
4. Start implementing features!

## Support

If you encounter issues not covered in this guide, please:
1. Check existing GitHub issues
2. Create a new issue with detailed information
3. Include error messages and logs
