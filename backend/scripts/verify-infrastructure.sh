#!/bin/bash

# Backend Infrastructure Verification Script
# This script verifies that all infrastructure components are properly configured

echo "🔍 Verifying Backend Infrastructure Setup..."
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env file exists
echo "1. Checking environment configuration..."
if [ -f ".env" ]; then
    echo -e "${GREEN}✓${NC} .env file found"
else
    echo -e "${RED}✗${NC} .env file not found"
    echo -e "${YELLOW}→${NC} Run: cp .env.example .env"
    exit 1
fi

# Check if node_modules exists
echo ""
echo "2. Checking dependencies..."
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} Dependencies installed"
else
    echo -e "${RED}✗${NC} Dependencies not installed"
    echo -e "${YELLOW}→${NC} Run: npm install"
    exit 1
fi

# Check if PostgreSQL is accessible
echo ""
echo "3. Checking PostgreSQL connection..."
if command -v psql &> /dev/null; then
    if psql -h localhost -U postgres -d scrapbook_db -c "SELECT 1" &> /dev/null; then
        echo -e "${GREEN}✓${NC} PostgreSQL is accessible"
    else
        echo -e "${RED}✗${NC} Cannot connect to PostgreSQL"
        echo -e "${YELLOW}→${NC} Run: docker compose up -d postgres"
    fi
else
    echo -e "${YELLOW}⚠${NC} psql not installed, skipping PostgreSQL check"
fi

# Check if Redis is accessible
echo ""
echo "4. Checking Redis connection..."
if command -v redis-cli &> /dev/null; then
    if redis-cli ping &> /dev/null; then
        echo -e "${GREEN}✓${NC} Redis is accessible"
    else
        echo -e "${RED}✗${NC} Cannot connect to Redis"
        echo -e "${YELLOW}→${NC} Run: docker compose up -d redis"
    fi
else
    echo -e "${YELLOW}⚠${NC} redis-cli not installed, skipping Redis check"
fi

# Check if migrations directory exists
echo ""
echo "5. Checking migrations..."
if [ -d "migrations" ]; then
    MIGRATION_COUNT=$(ls -1 migrations/*.sql 2>/dev/null | wc -l)
    echo -e "${GREEN}✓${NC} Found $MIGRATION_COUNT migration file(s)"
else
    echo -e "${RED}✗${NC} Migrations directory not found"
    exit 1
fi

# Check TypeScript compilation
echo ""
echo "6. Checking TypeScript compilation..."
if npx tsc --noEmit &> /dev/null; then
    echo -e "${GREEN}✓${NC} TypeScript compilation successful"
else
    echo -e "${RED}✗${NC} TypeScript compilation failed"
    echo -e "${YELLOW}→${NC} Run: npm run build"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. Start infrastructure services:"
echo "   docker compose up -d"
echo ""
echo "2. Run database migrations:"
echo "   npm run migrate"
echo ""
echo "3. Start development server:"
echo "   npm run dev"
echo ""
echo "4. Test health endpoints:"
echo "   curl http://localhost:3001/health"
echo "   curl http://localhost:3001/health/db"
echo "   curl http://localhost:3001/health/redis"
echo "   curl http://localhost:3001/health/s3"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
