# Project Structure

This document describes the complete structure of the AI-Powered Scrapbook Builder monorepo.

## Overview

The project is organized as a monorepo with two main workspaces:
- **frontend**: React application with TypeScript, Vite, and Tailwind CSS
- **backend**: Node.js/Express API with TypeScript

## Directory Structure

```
ai-scrapbook-builder/
│
├── .kiro/                          # Kiro specs and configuration
│   └── specs/
│       └── ai-scrapbook-builder/
│           ├── design.md           # System design document
│           ├── requirements.md     # Feature requirements
│           └── tasks.md            # Implementation tasks
│
├── frontend/                       # React Frontend Application
│   ├── public/                     # Static assets
│   │   └── vite.svg
│   ├── src/                        # Source code
│   │   ├── assets/                 # Images, fonts, etc.
│   │   ├── components/             # React components (to be created)
│   │   ├── contexts/               # React contexts (to be created)
│   │   ├── hooks/                  # Custom hooks (to be created)
│   │   ├── services/               # API services (to be created)
│   │   ├── types/                  # TypeScript type definitions
│   │   ├── utils/                  # Utility functions (to be created)
│   │   ├── App.tsx                 # Main App component
│   │   ├── App.css                 # App styles
│   │   ├── index.css               # Global styles with Tailwind
│   │   └── main.tsx                # Application entry point
│   ├── .env                        # Environment variables (not in git)
│   ├── .env.example                # Environment template
│   ├── .gitignore                  # Git ignore rules
│   ├── .prettierrc                 # Prettier configuration
│   ├── eslint.config.js            # ESLint configuration
│   ├── index.html                  # HTML template
│   ├── package.json                # Frontend dependencies
│   ├── postcss.config.js           # PostCSS configuration
│   ├── tailwind.config.js          # Tailwind CSS configuration
│   ├── tsconfig.json               # TypeScript project references
│   ├── tsconfig.app.json           # TypeScript app configuration
│   ├── tsconfig.node.json          # TypeScript node configuration
│   └── vite.config.ts              # Vite configuration
│
├── backend/                        # Node.js Backend API
│   ├── src/                        # Source code
│   │   ├── config/                 # Configuration files (to be created)
│   │   ├── controllers/            # Request handlers (to be created)
│   │   ├── middleware/             # Express middleware (to be created)
│   │   ├── models/                 # Data models (to be created)
│   │   ├── routes/                 # API routes (to be created)
│   │   ├── services/               # Business logic (to be created)
│   │   ├── utils/                  # Utility functions (to be created)
│   │   └── index.ts                # Application entry point
│   ├── migrations/                 # Database migrations (to be created)
│   ├── .env                        # Environment variables (not in git)
│   ├── .env.example                # Environment template
│   ├── .eslintrc.json              # ESLint configuration
│   ├── .gitignore                  # Git ignore rules
│   ├── .prettierrc                 # Prettier configuration
│   ├── package.json                # Backend dependencies
│   └── tsconfig.json               # TypeScript configuration
│
├── scripts/                        # Utility scripts
│   └── verify-setup.sh             # Setup verification script
│
├── .dockerignore                   # Docker ignore rules
├── .gitignore                      # Root git ignore rules
├── .prettierrc                     # Root Prettier configuration
├── docker-compose.yml              # Docker services configuration
├── package.json                    # Root package.json (monorepo)
├── package-lock.json               # Dependency lock file
├── PROJECT_STRUCTURE.md            # This file
├── README.md                       # Project documentation
└── SETUP.md                        # Setup instructions

```

## Technology Stack

### Frontend
- **Framework**: React 19.2.0
- **Language**: TypeScript 5.9.3
- **Build Tool**: Vite (Rolldown)
- **Styling**: Tailwind CSS 3.4.1
- **Canvas**: Konva.js 9.3.1 + react-konva 18.2.10
- **Animations**: Framer Motion 10.18.0
- **State Management**: Zustand 4.4.7
- **HTTP Client**: Axios 1.6.5
- **Local Storage**: idb 8.0.0 (IndexedDB wrapper)
- **Routing**: React Router DOM 6.21.1

### Backend
- **Runtime**: Node.js 20.x
- **Framework**: Express 4.18.2
- **Language**: TypeScript 5.3.3
- **Database**: PostgreSQL (via pg 8.11.3)
- **Cache**: Redis (via redis 4.6.12)
- **Storage**: AWS S3 (via aws-sdk 2.1529.0)
- **Authentication**: JWT (via jsonwebtoken 9.0.2)
- **File Upload**: Multer 1.4.5-lts.1
- **Image Processing**: Sharp 0.33.1
- **Password Hashing**: bcrypt 5.1.1
- **Validation**: Joi 17.11.0

### Development Tools
- **Linting**: ESLint
- **Formatting**: Prettier
- **Type Checking**: TypeScript
- **Process Management**: tsx (for backend dev server)
- **Monorepo**: npm workspaces

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database**: PostgreSQL 15 (Alpine)
- **Cache**: Redis 7 (Alpine)

## Key Configuration Files

### Frontend Configuration

#### `vite.config.ts`
- Path aliases for clean imports (@/components, @/hooks, etc.)
- Proxy configuration for API requests
- React plugin configuration

#### `tailwind.config.js`
- Custom color palette (pastel colors)
- Custom animations (glow, float)
- Extended theme configuration

#### `tsconfig.app.json`
- Strict TypeScript settings
- Path aliases matching Vite config
- Modern ES2022 target

### Backend Configuration

#### `tsconfig.json`
- ES2022 module system
- Strict type checking
- Source maps for debugging

#### `.eslintrc.json`
- TypeScript ESLint rules
- Node.js environment
- Custom rule overrides

### Docker Configuration

#### `docker-compose.yml`
- PostgreSQL service on port 5432
- Redis service on port 6379
- Persistent volumes for data
- Health checks for both services

## Environment Variables

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001
VITE_ENABLE_AI_FEATURES=true
VITE_ENABLE_EXPORT=true
VITE_ENV=development
```

### Backend (.env)
```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/scrapbook_db

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
S3_BUCKET_NAME=scrapbook-assets

# OpenAI
OPENAI_API_KEY=your-api-key

# Limits
RATE_LIMIT_MAX_REQUESTS=100
MAX_IMAGE_SIZE=26214400
MAX_VIDEO_SIZE=104857600
```

## NPM Scripts

### Root Level
```bash
npm run dev              # Start both frontend and backend
npm run dev:frontend     # Start frontend only
npm run dev:backend      # Start backend only
npm run build            # Build both projects
npm run test             # Run all tests
```

### Frontend
```bash
npm run dev              # Start dev server (port 5173)
npm run build            # Build for production
npm run lint             # Run ESLint
npm run format           # Format with Prettier
npm run preview          # Preview production build
```

### Backend
```bash
npm run dev              # Start dev server with tsx watch
npm run build            # Compile TypeScript
npm run start            # Run compiled code
npm run lint             # Run ESLint
npm run format           # Format with Prettier
```

## Development Workflow

1. **Start Docker services**: `docker-compose up -d`
2. **Start development servers**: `npm run dev`
3. **Make changes** in `frontend/src` or `backend/src`
4. **Hot reload** automatically applies changes
5. **Run linting**: `npm run lint`
6. **Format code**: `npm run format`
7. **Commit changes** with descriptive messages

## Next Steps

After the initial setup (Task 1), the following tasks will add:

- Database schema and migrations (Task 2)
- Authentication system (Task 3)
- Project management backend (Task 4)
- Asset management system (Task 5)
- Frontend state management (Task 6)
- IndexedDB storage layer (Task 7)
- UI component library (Task 8)
- Canvas editor with Konva (Task 9)
- And many more features...

## Resources

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Konva.js Documentation](https://konvajs.org/docs/)
- [Express Guide](https://expressjs.com/en/guide/routing.html)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
