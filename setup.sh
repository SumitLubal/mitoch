#!/bin/bash

echo "🥗 Setting up DietAI Development Environment..."
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker Desktop:"
    echo "   Mac: https://docs.docker.com/desktop/install/mac-install/"
    echo "   Windows: https://docs.docker.com/desktop/install/windows-install/"
    echo "   Linux: https://docs.docker.com/desktop/install/linux-install/"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

echo "✅ Docker is installed and running"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+:"
    echo "   https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_VERSION="18.0.0"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    echo "❌ Node.js version must be 18 or higher. Current: $NODE_VERSION"
    exit 1
fi

echo "✅ Node.js $NODE_VERSION is installed"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Please install Node.js which includes npm."
    exit 1
fi

echo "✅ npm is installed"

# Check if project directory is empty (except this script)
FILE_COUNT=$(ls -1 | grep -v setup.sh | wc -l)
if [ "$FILE_COUNT" -gt 0 ]; then
    echo "⚠️  Current directory is not empty. Make sure you're in the right place."
    echo "   Continue anyway? (y/n)"
    read -r CONTINUE
    if [[ ! "$CONTINUE" =~ ^[Yy]$ ]]; then
        echo "Aborted."
        exit 1
    fi
fi

echo ""
echo "📦 Starting setup..."
echo ""

# Create necessary directories
mkdir -p app/api app/components app/lib prisma docker data

# Copy environment file if it doesn't exist
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local from template..."
    cp .env.local.example .env.local
    echo "   ⚠️  Please edit .env.local and add your Xiaomimimo API key!"
else
    echo "✅ .env.local already exists"
fi

# Start Docker services
echo ""
echo "🐳 Starting Docker services (PostgreSQL + Redis)..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start Docker services"
    exit 1
fi

echo "✅ Docker services started"

# Wait for PostgreSQL to be ready
echo ""
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 10

# Install Node.js dependencies
echo ""
echo "📦 Installing Node.js dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ npm install failed"
    exit 1
fi

echo "✅ Dependencies installed"

# Generate Prisma client
echo ""
echo "🔧 Generating Prisma client..."
npx prisma generate

if [ $? -ne 0 ]; then
    echo "❌ Prisma generate failed"
    echo "   Make sure DATABASE_URL is correct in .env.local"
    exit 1
fi

echo "✅ Prisma client generated"

# Run migrations
echo ""
echo "🗄️  Running database migrations..."
npx prisma migrate dev --name init

if [ $? -ne 0 ]; then
    echo "❌ Database migration failed"
    echo "   Check your DATABASE_URL in .env.local"
    echo "   Make sure PostgreSQL is running: docker-compose ps"
    exit 1
fi

echo "✅ Database migrated"

# Seed database
echo ""
echo "🌱 Seeding database with initial recipes..."
npx prisma db seed

if [ $? -ne 0 ]; then
    echo "⚠️  Database seeding failed (this is okay for now)"
    echo "   You can run: npm run db:seed later"
else
    echo "✅ Database seeded"
fi

# Create basic directory structure
echo ""
echo "📁 Creating directory structure..."
mkdir -p app/(auth)/app/(onboarding)/app/(dashboard)/app/recipes/app/shopping/app/fridge
mkdir -p lib/api lib/hooks lib/utils lib/ai
mkdir -p components/ui components/auth components/onboarding components/recipes components/daily components/shopping components/fridge

echo "✅ Directory structure created"

# Summary
echo ""
echo "🎉 Setup Complete!"
echo ""
echo "Next steps:"
echo "  1. Edit .env.local and add your Xiaomimimo API key"
echo "  2. Run: make dev"
echo "  3. Open: http://localhost:3000"
echo ""
echo "Useful commands:"
echo "  make dev          - Start development server"
echo "  make logs         - View Docker logs"
echo "  make test         - Run tests"
echo "  make db:studio    - Open Prisma Studio"
echo "  make clean        - Reset everything"
echo ""
echo "Happy coding! 🚀"