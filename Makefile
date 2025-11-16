.PHONY: help dev build up down logs clean restart migrate test

# Default target
help:
	@echo "Available commands:"
	@echo "  make dev          - Start development environment (DB + Redis only)"
	@echo "  make build        - Build Docker images"
	@echo "  make up           - Start all services"
	@echo "  make down         - Stop all services"
	@echo "  make logs         - View logs"
	@echo "  make clean        - Remove containers and volumes"
	@echo "  make restart      - Restart all services"
	@echo "  make migrate      - Run database migrations"
	@echo "  make test         - Run tests"
	@echo "  make prod-build   - Build production images"
	@echo "  make prod-up      - Start production environment"
	@echo "  make prod-down    - Stop production environment"

# Development environment (DB + Redis only)
dev:
	docker-compose up -d postgres redis
	@echo "Development services started (PostgreSQL + Redis)"
	@echo "PostgreSQL: localhost:5432"
	@echo "Redis: localhost:6379"

# Build Docker images
build:
	docker-compose build

# Start all services
up:
	docker-compose up -d
	@echo "All services started"

# Stop all services
down:
	docker-compose down

# View logs
logs:
	docker-compose logs -f

# Clean up containers and volumes
clean:
	docker-compose down -v
	@echo "Containers and volumes removed"

# Restart services
restart:
	docker-compose restart

# Run database migrations
migrate:
	docker-compose exec backend npm run migrate

# Run tests
test:
	docker-compose exec backend npm test
	docker-compose exec frontend npm test

# Production commands
prod-build:
	docker-compose -f docker-compose.prod.yml build

prod-up:
	docker-compose -f docker-compose.prod.yml up -d
	@echo "Production environment started"

prod-down:
	docker-compose -f docker-compose.prod.yml down

prod-logs:
	docker-compose -f docker-compose.prod.yml logs -f

# Database commands
db-shell:
	docker-compose exec postgres psql -U postgres -d scrapbook_db

db-backup:
	docker-compose exec postgres pg_dump -U postgres scrapbook_db > backup-$$(date +%Y%m%d-%H%M%S).sql
	@echo "Database backup created"

db-restore:
	@read -p "Enter backup file name: " file; \
	docker-compose exec -T postgres psql -U postgres -d scrapbook_db < $$file

# Redis commands
redis-cli:
	docker-compose exec redis redis-cli

redis-flush:
	docker-compose exec redis redis-cli FLUSHALL
	@echo "Redis cache cleared"

# Health checks
health:
	@echo "Checking service health..."
	@curl -f http://localhost:3001/health || echo "Backend: DOWN"
	@curl -f http://localhost:80/health || echo "Frontend: DOWN"
	@docker-compose exec postgres pg_isready -U postgres || echo "PostgreSQL: DOWN"
	@docker-compose exec redis redis-cli ping || echo "Redis: DOWN"
