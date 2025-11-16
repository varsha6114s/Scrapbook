#!/bin/bash

# AI Scrapbook Builder - Quick Start Script
# This script helps you get the application running locally

set -e

echo "🎨 AI Scrapbook Builder - Quick Start"
echo "======================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is installed
check_docker() {
    if command -v docker &> /dev/null; then
        echo -e "${GREEN}✓${NC} Docker is installed"
        return 0
    else
        echo -e "${RED}✗${NC} Docker is not installed"
        return 1
    fi
}

# Check if Docker Compose is available
check_docker_compose() {
    if docker compose version &> /dev/null; then
        echo -e "${GREEN}✓${NC} Docker Compose is available"
        return 0
    elif command -v docker-compose &> /dev/null; then
        echo -e "${GREEN}✓${NC} Docker Compose is available (standalone)"
        return 0
    else
        echo -e "${RED}✗${NC} Docker Compose is not available"
        return 1
    fi
}

# Check if Node.js is installed
check_node() {
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        echo -e "${GREEN}✓${NC} Node.js is installed ($NODE_VERSION)"
        return 0
    else
        echo -e "${RED}✗${NC} Node.js is not installed"
        return 1
    fi
}

# Check if npm is installed
check_npm() {
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm --version)
        echo -e "${GREEN}✓${NC} npm is installed ($NPM_VERSION)"
        return 0
    else
        echo -e "${RED}✗${NC} npm is not installed"
        return 1
    fi
}

# Check prerequisites
echo "Checking prerequisites..."
echo ""

DOCKER_OK=false
NODE_OK=false
NPM_OK=false

if check_docker && check_docker_compose; then
    DOCKER_OK=true
fi

if check_node; then
    NODE_OK=true
fi

if check_npm; then
    NPM_OK=true
fi

echo ""

# If Docker is not installed, provide instructions
if [ "$DOCKER_OK" = false ]; then
    echo -e "${YELLOW}⚠${NC}  Docker is not installed. Please install Docker Desktop:"
    echo ""
    echo "   For macOS:"
    echo "   1. Download from: https://www.docker.com/products/docker-desktop/"
    echo "   2. Or install via Homebrew: brew install --cask docker"
    echo ""
    echo "   After installation, start Docker Desktop and run this script again."
    echo ""
    exit 1
fi

# If Node.js is not installed, provide instructions
if [ "$NODE_OK" = false ] || [ "$NPM_OK" = false ]; then
    echo -e "${YELLOW}⚠${NC}  Node.js or npm is not installed. Please install Node.js:"
    echo ""
    echo "   For macOS:"
    echo "   1. Download from: https://nodejs.org/"
    echo "   2. Or install via Homebrew: brew install node"
    echo ""
    exit 1
fi

# Check if .env files exist
echo "Checking configuration files..."
echo ""

if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}⚠${NC}  backend/.env not found. Creating from example..."
    cp backend/.env.example backend/.env
    echo -e "${GREEN}✓${NC} Created backend/.env"
else
    echo -e "${GREEN}✓${NC} backend/.env exists"
fi

if [ ! -f "frontend/.env" ]; then
    echo -e "${YELLOW}⚠${NC}  frontend/.env not found. Creating from example..."
    cp frontend/.env.example frontend/.env
    echo -e "${GREEN}✓${NC} Created frontend/.env"
else
    echo -e "${GREEN}✓${NC} frontend/.env exists"
fi

echo ""

# Ask user what they want to do
echo "What would you like to do?"
echo ""
echo "1) Start services (PostgreSQL + Redis) and development servers"
echo "2) Start services only (PostgreSQL + Redis)"
echo "3) Install dependencies only"
echo "4) Run database migrations"
echo "5) Stop all services"
echo "6) View logs"
echo "7) Reset database (WARNING: deletes all data)"
echo "8) Exit"
echo ""
read -p "Enter your choice (1-8): " choice

case $choice in
    1)
        echo ""
        echo "Starting services and development servers..."
        echo ""
        
        # Start Docker services
        echo "Starting PostgreSQL and Redis..."
        docker compose up -d postgres redis
        
        # Wait for services to be ready
        echo "Waiting for services to be ready..."
        sleep 10
        
        # Check if node_modules exists
        if [ ! -d "node_modules" ] || [ ! -d "backend/node_modules" ] || [ ! -d "frontend/node_modules" ]; then
            echo ""
            echo "Installing dependencies..."
            npm install
        fi
        
        # Check if migrations have been run
        echo ""
        echo "Checking database..."
        cd backend
        npm run migrate || true
        cd ..
        
        echo ""
        echo -e "${GREEN}✓${NC} Services started successfully!"
        echo ""
        echo "Starting development servers..."
        echo ""
        echo "Frontend will be available at: http://localhost:5173"
        echo "Backend will be available at: http://localhost:3001"
        echo ""
        echo "Press Ctrl+C to stop the servers"
        echo ""
        
        # Start development servers
        npm run dev
        ;;
        
    2)
        echo ""
        echo "Starting services (PostgreSQL + Redis)..."
        docker compose up -d postgres redis
        
        echo ""
        echo "Waiting for services to be ready..."
        sleep 10
        
        echo ""
        echo -e "${GREEN}✓${NC} Services started successfully!"
        echo ""
        echo "PostgreSQL: localhost:5432"
        echo "Redis: localhost:6379"
        echo ""
        echo "To start development servers, run: npm run dev"
        echo "To stop services, run: docker compose down"
        ;;
        
    3)
        echo ""
        echo "Installing dependencies..."
        npm install
        
        echo ""
        echo -e "${GREEN}✓${NC} Dependencies installed successfully!"
        ;;
        
    4)
        echo ""
        echo "Running database migrations..."
        
        # Make sure services are running
        docker compose up -d postgres redis
        sleep 5
        
        cd backend
        npm run migrate
        cd ..
        
        echo ""
        echo -e "${GREEN}✓${NC} Migrations completed successfully!"
        ;;
        
    5)
        echo ""
        echo "Stopping all services..."
        docker compose down
        
        echo ""
        echo -e "${GREEN}✓${NC} All services stopped!"
        ;;
        
    6)
        echo ""
        echo "Viewing logs (Press Ctrl+C to exit)..."
        echo ""
        docker compose logs -f
        ;;
        
    7)
        echo ""
        echo -e "${RED}WARNING:${NC} This will delete all data in the database!"
        read -p "Are you sure? (yes/no): " confirm
        
        if [ "$confirm" = "yes" ]; then
            echo ""
            echo "Resetting database..."
            docker compose down -v
            docker compose up -d postgres redis
            sleep 10
            
            cd backend
            npm run migrate
            cd ..
            
            echo ""
            echo -e "${GREEN}✓${NC} Database reset successfully!"
        else
            echo "Cancelled."
        fi
        ;;
        
    8)
        echo ""
        echo "Goodbye!"
        exit 0
        ;;
        
    *)
        echo ""
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac
