.PHONY: setup dev test build deploy clean logs stop migrate seed generate

# Setup
setup:
	@chmod +x setup.sh
	@./setup.sh

# Development
dev:
	@echo "Starting development server..."
	@npm run dev

dev-ai:
	@echo "Starting with AI model server..."
	@docker-compose --profile ai up -d
	@npm run dev

dev-proxy:
	@echo "Starting with LLM proxy..."
	@docker-compose --profile proxy up -d
	@npm run dev

# Docker Management
docker-up:
	@echo "Starting Docker services..."
	@docker-compose up -d

docker-down:
	@echo "Stopping Docker services..."
	@docker-compose down

docker-logs:
	@docker-compose logs -f

# Database
db-generate:
	@echo "Generating Prisma client..."
	@npx prisma generate

db-migrate:
	@echo "Running migrations..."
	@npx prisma migrate dev

db-seed:
	@echo "Seeding database..."
	@npx prisma db seed

db-studio:
	@echo "Opening Prisma Studio..."
	@npx prisma studio

# Testing
test:
	@echo "Running tests..."
	@npm run test

test-watch:
	@npm run test:watch

test-coverage:
	@npm run test:coverage

# Build & Production
build:
	@echo "Building for production..."
	@npm run build

start:
	@echo "Starting production build..."
	@npm start

# Deployment
deploy:
	@echo "Deploying to production..."
	@npm run deploy

# Cleanup
clean:
	@echo "Cleaning up..."
	@docker-compose down -v
	@rm -rf node_modules .next
	@echo "Cleaned. Run 'make setup' again."

# Utilities
generate:
	@npx prisma generate

update:
	@npm update
	@npx prisma generate

# Info
info:
	@echo "DietAI Development Environment"
	@echo "============================="
	@echo ""
	@echo "Services:"
	@docker-compose ps
	@echo ""
	@echo "Database:"
	@echo "  PostgreSQL: localhost:5432"
	@echo "  Redis: localhost:6379"
	@echo ""
	@echo "App:"
	@echo "  http://localhost:3000"
	@echo ""
	@echo "Logs:"
	@echo "  make docker-logs"

# Help
help:
	@echo "Available commands:"
	@echo ""
	@echo "Setup:"
	@echo "  make setup          - One-time setup"
	@echo ""
	@echo "Development:"
	@echo "  make dev            - Start dev server"
	@echo "  make dev-ai         - Start with AI services"
	@echo "  make dev-proxy      - Start with LLM proxy"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up      - Start services"
	@echo "  make docker-down    - Stop services"
	@echo "  make docker-logs    - View logs"
	@echo ""
	@echo "Database:"
	@echo "  make db-generate    - Generate Prisma client"
	@echo "  make db-migrate     - Run migrations"
	@echo "  make db-seed        - Seed database"
	@echo "  make db-studio      - Open Prisma Studio"
	@echo ""
	@echo "Testing:"
	@echo "  make test           - Run tests"
	@echo "  make test-coverage  - Coverage report"
	@echo ""
	@echo "Production:"
	@echo "  make build          - Build app"
	@echo "  make start          - Start production"
	@echo "  make deploy         - Deploy"
	@echo ""
	@echo "Maintenance:"
	@echo "  make clean          - Reset everything"
	@echo "  make update         - Update dependencies"
	@echo "  make info           - System info"