#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🔍 Verifying AI Scrapbook Builder Setup..."
echo ""

# Check Node.js version
echo -n "Checking Node.js version... "
NODE_VERSION=$(node -v 2>/dev/null)
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} $NODE_VERSION"
else
    echo -e "${RED}✗${NC} Node.js not found"
    exit 1
fi

# Check npm version
echo -n "Checking npm version... "
NPM_VERSION=$(npm -v 2>/dev/null)
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} $NPM_VERSION"
else
    echo -e "${RED}✗${NC} npm not found"
    exit 1
fi

# Check if node_modules exist
echo -n "Checking dependencies installation... "
if [ -d "node_modules" ] && [ -d "frontend/node_modules" ] && [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Dependencies installed"
else
    echo -e "${RED}✗${NC} Dependencies not installed. Run: npm install"
    exit 1
fi

# Check TypeScript compilation - Frontend
echo -n "Checking frontend TypeScript... "
cd frontend
if npx tsc -b --noEmit 2>/dev/null; then
    echo -e "${GREEN}✓${NC} No TypeScript errors"
else
    echo -e "${RED}✗${NC} TypeScript errors found"
fi
cd ..

# Check TypeScript compilation - Backend
echo -n "Checking backend TypeScript... "
cd backend
if npx tsc --noEmit 2>/dev/null; then
    echo -e "${GREEN}✓${NC} No TypeScript errors"
else
    echo -e "${RED}✗${NC} TypeScript errors found"
fi
cd ..

# Check environment files
echo -n "Checking environment files... "
ENV_MISSING=0
if [ ! -f "frontend/.env" ]; then
    echo -e "${YELLOW}⚠${NC} frontend/.env missing (copy from .env.example)"
    ENV_MISSING=1
fi
if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}⚠${NC} backend/.env missing (copy from .env.example)"
    ENV_MISSING=1
fi
if [ $ENV_MISSING -eq 0 ]; then
    echo -e "${GREEN}✓${NC} Environment files present"
fi

# Check Docker
echo -n "Checking Docker... "
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✓${NC} Docker installed"
    
    # Check if Docker is running
    if docker info &> /dev/null; then
        echo -n "Checking Docker services... "
        
        # Check if containers are running
        POSTGRES_RUNNING=$(docker ps --filter "name=scrapbook-postgres" --format "{{.Names}}" 2>/dev/null)
        REDIS_RUNNING=$(docker ps --filter "name=scrapbook-redis" --format "{{.Names}}" 2>/dev/null)
        
        if [ -n "$POSTGRES_RUNNING" ] && [ -n "$REDIS_RUNNING" ]; then
            echo -e "${GREEN}✓${NC} PostgreSQL and Redis running"
        else
            echo -e "${YELLOW}⚠${NC} Docker services not running. Run: docker-compose up -d"
        fi
    else
        echo -e "${YELLOW}⚠${NC} Docker daemon not running"
    fi
else
    echo -e "${YELLOW}⚠${NC} Docker not installed"
fi

echo ""
echo "✅ Setup verification complete!"
echo ""
echo "To start development:"
echo "  1. Ensure Docker services are running: docker-compose up -d"
echo "  2. Start dev servers: npm run dev"
echo "  3. Open http://localhost:5173 in your browser"
