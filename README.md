# AI-Powered Scrapbook Builder

A full-stack web application for creating, editing, and sharing multi-page digital scrapbooks with AI assistance.

## Features

- 🎨 Drag-and-drop canvas editor with Konva.js
- 🤖 AI-powered layout generation, caption writing, and sticker creation
- 📄 Multi-page scrapbook support with animations
- 💾 Hybrid local/cloud storage with autosaving
- 📤 Export to PDF, ZIP, MP4, and PNG
- 🔗 Shareable links for public viewing
- 🎭 Glassmorphism UI with smooth animations

## Tech Stack

### Frontend
- React 18 with TypeScript
- Konva.js for canvas rendering
- Tailwind CSS for styling
- Framer Motion for animations
- Zustand for state management
- IndexedDB for local storage

### Backend
- Node.js with Express
- PostgreSQL for data storage
- Redis for caching
- AWS S3 for asset storage
- OpenAI API for AI features

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- Docker and Docker Compose
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-scrapbook-builder
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Frontend
cp frontend/.env.example frontend/.env

# Backend
cp backend/.env.example backend/.env
```

4. Start PostgreSQL and Redis with Docker:
```bash
docker-compose up -d
```

5. Start the development servers:
```bash
# Start both frontend and backend
npm run dev

# Or start them separately
npm run dev:frontend
npm run dev:backend
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:3001`.

### Docker Services

The project includes Docker Compose configuration for local development:

- **PostgreSQL**: Database server on port 5432
- **Redis**: Cache server on port 6379

To manage Docker services:

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Reset data (WARNING: deletes all data)
docker-compose down -v
```

## Project Structure

```
ai-scrapbook-builder/
├── frontend/              # React frontend application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── contexts/     # Context providers
│   │   ├── hooks/        # Custom hooks
│   │   ├── services/     # API and utility services
│   │   └── types/        # TypeScript types
│   └── package.json
├── backend/              # Node.js backend API
│   ├── src/
│   │   ├── routes/       # API routes
│   │   ├── controllers/  # Request handlers
│   │   ├── services/     # Business logic
│   │   ├── middleware/   # Express middleware
│   │   ├── models/       # Data models
│   │   └── config/       # Configuration
│   └── package.json
├── docker-compose.yml    # Docker services configuration
└── package.json          # Root package.json (monorepo)
```

## Development

### Available Scripts

```bash
# Install all dependencies
npm install

# Start development servers
npm run dev

# Build for production
npm run build

# Run linting
npm run lint

# Format code
npm run format
```

### Code Quality

The project uses:
- **ESLint** for code linting
- **Prettier** for code formatting
- **TypeScript** for type safety

## Environment Variables

### Frontend (.env)

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `VITE_API_URL` | Backend API URL | `http://localhost:3001` | Yes |
| `VITE_API_TIMEOUT` | API request timeout (ms) | `30000` | No |
| `VITE_ENABLE_AI_FEATURES` | Enable AI features | `true` | No |
| `VITE_ENABLE_EXPORT` | Enable export functionality | `true` | No |
| `VITE_ENV` | Environment name | `development` | No |

### Backend (.env)

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | Yes |
| `NODE_ENV` | Environment (development/production) | Yes |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `REDIS_URL` | Redis connection string | Yes |
| `JWT_SECRET` | Secret for JWT tokens | Yes |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | Yes |
| `AWS_REGION` | AWS region | Yes (if using S3) |
| `AWS_ACCESS_KEY_ID` | AWS access key | Yes (if using S3) |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | Yes (if using S3) |
| `S3_BUCKET_NAME` | S3 bucket for assets | Yes (if using S3) |
| `OPENAI_API_KEY` | OpenAI API key | Yes (if using AI) |
| `ALLOWED_ORIGINS` | CORS allowed origins | Yes |

See `.env.example` files for complete configuration options.

## Documentation

📚 **[Complete Documentation](docs/)** - All documentation organized by category

### Quick Links

#### 🚀 Getting Started
- **[START HERE](docs/START_HERE.md)** ⭐ - 5-minute quick start
- **[Setup Guide](docs/setup/GET_STARTED.md)** - Complete setup instructions
- **[Quick Reference](docs/reference/QUICK_REFERENCE.md)** - Common commands

#### 🌐 Deployment
- **[Deployment Quick Guide](docs/deployment/DEPLOYMENT_QUICK_GUIDE.md)** - Multiple deployment options
- **[Deployment Guide](docs/deployment/DEPLOYMENT.md)** - Complete deployment documentation

#### 📖 User Guides
- **[Quick Start Guide](docs/guides/QUICK_START_GUIDE.md)** - User manual
- **[Feature Showcase](docs/guides/FEATURE_SHOWCASE.md)** - All features
- **[Demo Script](docs/guides/DEMO_SCRIPT.md)** - Demo walkthrough

#### 🔌 Reference
- **[API Documentation](docs/reference/API_DOCUMENTATION.md)** - Complete API reference
- **[Project Summary](docs/architecture/PROJECT_SUMMARY.md)** - Tech stack & architecture
- **[Documentation Index](docs/reference/DOCUMENTATION_INDEX.md)** - Full documentation index

## License

MIT

## Contributing

Contributions are welcome! Please read the contributing guidelines before submitting PRs.
