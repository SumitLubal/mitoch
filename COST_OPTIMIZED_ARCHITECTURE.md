# Cost-Optimized Architecture & Docker-Based Development

## Updated Tech Stack for Minimal Costs

### **Frontend Architecture: Client-Side Rendering (CSR)**
- **Framework**: Next.js 14 with **static export** + client-side rendering
- **No SSR**: All data fetching happens on client-side
- **Hosting**: **Cloudflare Pages** (FREE tier: 500 requests/day, 100GB bandwidth)
- **Alternative**: GitHub Pages (completely free) or Netlify (free tier)

### **Backend Strategy: Serverless Functions + Docker**
- **API Routes**: Next.js API routes (deployed as serverless on Vercel free tier)
- **Local Development**: Docker Compose with PostgreSQL + Redis
- **Production**: Supabase (free tier: 500MB DB, 1GB storage) or self-hosted on Railway ($5/month)

### **AI/LLM Integration**
- **Provider**: Xiaomimimo API (OpenAI-compatible)
- **Cost**: ~$0.001-0.01 per request (much cheaper than OpenAI)
- **Usage**: Client-side API calls with proxy for CORS if needed

### **Image Recognition**
- **Option A**: Self-hosted YOLOv8 model (Docker, one-time setup)
- **Option B**: Cloud Vision API (pay-per-use, ~$1.50/1000 images)
- **Option C**: Remove image feature initially, use manual input

### **Total Monthly Cost Estimate: $0-10**

## Architecture Comparison

### **OLD (Expensive)**
```
Frontend: Vercel SSR ($20/month)
Backend: Vercel API Routes ($20/month)
Database: Supabase ($50/month)
AI: OpenAI API ($200-400/month)
Image: Google Vision ($100-200/month)
Total: $390-690/month
```

### **NEW (Cost-Optimized)**
```
Frontend: Cloudflare Pages (FREE)
Backend: Vercel Serverless (FREE tier)
Database: Docker/Supabase Free ($0-5)
AI: Xiaomimimo API ($10-50/month)
Image: Self-hosted or Manual ($0-20)
Total: $10-75/month
```

## Docker-Based Development Environment

### **docker-compose.yml**
```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:15-alpine
    container_name: dietai_postgres
    environment:
      POSTGRES_USER: dietai
      POSTGRES_PASSWORD: dietai123
      POSTGRES_DB: dietai_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U dietai"]
      interval: 5s
      timeout: 5s
      retries: 5

  # Redis for Caching & Sessions
  redis:
    image: redis:7-alpine
    container_name: dietai_redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes

  # Optional: Local AI Model Server (for image recognition)
  ai-model:
    image: python:3.11-slim
    container_name: dietai_ai_model
    working_dir: /app
    volumes:
      - ./ai-model:/app
    ports:
      - "8000:8000"
    environment:
      - PYTHONUNBUFFERED=1
    command: >
      bash -c "pip install fastapi uvicorn torch torchvision
      && python -m uvicorn main:app --host 0.0.0.0 --port 8000"
    profiles:
      - ai  # Only start when needed: docker-compose --profile ai up

  # Optional: Local LLM Proxy (for Xiaomimimo API)
  llm-proxy:
    image: node:20-alpine
    container_name: dietai_llm_proxy
    working_dir: /app
    volumes:
      - ./llm-proxy:/app
    ports:
      - "3001:3001"
    environment:
      - XIAOMIMIMO_API_KEY=${XIAOMIMIMO_API_KEY}
    command: npm start
    profiles:
      - proxy

volumes:
  postgres_data:
  redis_data:
```

### **Development Setup Script** (`setup.sh`)
```bash
#!/bin/bash

echo "Setting up DietAI Development Environment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Docker not found. Please install Docker Desktop first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "Docker Compose not found. Installing..."
    # On Mac: brew install docker-compose
    # On Linux: sudo apt install docker-compose
fi

# Create environment file
if [ ! -f .env.local ]; then
    echo "Creating .env.local file..."
    cat > .env.local << EOF
# Database
DATABASE_URL="postgresql://dietai:dietai123@localhost:5432/dietai_dev"
REDIS_URL="redis://localhost:6379"

# Authentication
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dev-secret-key-change-in-production"

# Xiaomimimo API
XIAOMIMIMO_API_KEY="your-api-key-here"
XIAOMIMIMO_API_URL="https://api.xiaomimimo.com/v1"

# Optional: If using Cloudinary for image storage
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Optional: If using Resend for emails
RESEND_API_KEY=""

# Optional: Sentry for error tracking
SENTRY_DSN=""
EOF
    echo "✓ Created .env.local"
fi

# Start Docker services
echo "Starting Docker services..."
docker-compose up -d postgres redis

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL to start..."
sleep 10

# Run database migrations
echo "Running database migrations..."
npx prisma migrate dev --name init

# Seed database with recipes
echo "Seeding database with initial recipes..."
npx prisma db seed

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start development:"
echo "  npm run dev"
echo ""
echo "To stop services:"
echo "  docker-compose down"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f"
```

### **Makefile for Common Tasks**
```makefile
.PHONY: setup dev test build deploy clean logs

# Setup development environment
setup:
	@chmod +x setup.sh
	@./setup.sh

# Start development
dev:
	@echo "Starting development server..."
	@npm run dev

# Start with AI services
dev-ai:
	@echo "Starting with AI model server..."
	@docker-compose --profile ai up -d
	@npm run dev

# Start with LLM proxy
dev-proxy:
	@echo "Starting with LLM proxy..."
	@docker-compose --profile proxy up -d
	@npm run dev

# Run tests
test:
	@npm run test

# Build for production
build:
	@npm run build

# Start production build locally
start:
	@npm start

# Run database migrations
migrate:
	@npx prisma migrate dev

# Seed database
seed:
	@npx prisma db seed

# View logs
logs:
	@docker-compose logs -f

# Stop all services
stop:
	@docker-compose down

# Clean everything (WARNING: deletes data)
clean:
	@docker-compose down -v
	@rm -rf node_modules
	@rm -rf .next
	@echo "Cleaned. Run 'make setup' again."

# Generate Prisma client
generate:
	@npx prisma generate

# Update dependencies
update:
	@npm update
	@npx prisma generate
```

## Updated Project Structure

### **Client-Side Rendering Approach**

```
/app/
├── layout.tsx              # Root layout (static)
├── page.tsx                # Landing page (static)
├── globals.css             # Global styles
│
├── (auth)/                 # Authentication routes
│   ├── layout.tsx
│   ├── signin/page.tsx     # Client-side form
│   ├── signup/page.tsx     # Client-side form
│   └── verify/page.tsx
│
├── (onboarding)/           # Onboarding routes
│   ├── layout.tsx
│   └── page.tsx            # Multi-step CSR wizard
│
├── (dashboard)/            # Protected routes
│   ├── layout.tsx          # Client-side nav
│   ├── page.tsx            # Dashboard (CSR)
│   ├── daily/page.tsx      # Daily check-in (CSR)
│   ├── recipes/page.tsx    # Recipe browser (CSR)
│   ├── recipes/[id]/page.tsx # Recipe detail (CSR)
│   ├── shopping/page.tsx   # Shopping list (CSR)
│   └── fridge/page.tsx     # Fridge scanner (CSR)
│
└── api/                    # Serverless functions only
    ├── auth/
    │   └── [...nextauth].ts
    ├── users/
    │   ├── profile.ts
    │   └── weight.ts
    ├── recipes/
    │   ├── recommend.ts    # ML recommendations
    │   └── rate.ts
    ├── daily/
    │   └── checkin.ts
    ├── shopping/
    │   └── generate.ts
    ├── fridge/
    │   └── scan.ts
    └── llm/
        └── generate.ts     # Xiaomimimo proxy

/lib/                       # Client-side utilities
├── api/                    # API client functions
│   ├── auth.ts
│   ├── recipes.ts
│   ├── daily.ts
│   └── llm.ts
├── hooks/                  # React hooks
│   ├── useAuth.ts
│   ├── useRecipes.ts
│   └── useDailyCheckin.ts
├── utils/                  # Client utilities
│   ├── storage.ts
│   ├── validators.ts
│   └── helpers.ts
└── ai/                     # Client-side AI helpers
    └── prompts.ts

/components/                # UI components (all client-side)
├── ui/                     # shadcn/ui components
├── auth/
├── onboarding/
├── recipes/
├── daily/
├── shopping/
└── fridge/

/prisma/                    # Database schema
├── schema.prisma
└── seed.ts

/docker/                    # Docker configuration
├── docker-compose.yml
├── postgres-init.sql
└── ai-model/
    ├── main.py            # Image recognition API
    └── requirements.txt

/scripts/                   # Helper scripts
├── setup.sh
├── seed.ts
└── deploy.sh

.env.local                  # Local environment variables
```

## Client-Side Data Fetching Strategy

### **React Query for State Management**

```typescript
// lib/api/recipes.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// Get daily recommendations (client-side)
export function useDailyRecommendations() {
  return useQuery({
    queryKey: ['recipes', 'daily'],
    queryFn: async () => {
      const token = localStorage.getItem('auth_token')
      const res = await fetch('/api/recipes/recommend', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed to fetch')
      return res.json()
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!localStorage.getItem('auth_token')
  })
}

// Rate recipe (client-side)
export function useRateRecipe() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ recipeId, rating, feedback }) => {
      const token = localStorage.getItem('auth_token')
      const res = await fetch(`/api/recipes/rate/${recipeId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ rating, feedback })
      })
      if (!res.ok) throw new Error('Failed to rate')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['recipes'])
      queryClient.invalidateQueries(['daily'])
    }
  })
}

// Get shopping list (client-side)
export function useShoppingList() {
  return useQuery({
    queryKey: ['shopping'],
    queryFn: async () => {
      const token = localStorage.getItem('auth_token')
      const res = await fetch('/api/shopping/generate', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed to fetch')
      return res.json()
    },
    enabled: !!localStorage.getItem('auth_token')
  })
}
```

### **Xiaomimimo API Integration (Client-Side)**

```typescript
// lib/ai/llm-client.ts
const XIAOMIMIMO_API_URL = process.env.NEXT_PUBLIC_XIAOMIMIMO_API_URL || 'https://api.xiaomimimo.com/v1'
const XIAOMIMIMO_API_KEY = process.env.NEXT_PUBLIC_XIAOMIMIMO_API_KEY

// For client-side, we need to proxy through our API to hide API key
// Or use environment variables if building for desktop/electron

export async function generateRecipeFromFridge(
  ingredients: string[],
  userProfile: any,
  missingIngredients: string[]
) {
  const prompt = `
    Create a healthy recipe using these ingredients:
    Available: ${ingredients.join(', ')}
    Missing (can add 1-2): ${missingIngredients.join(', ')}

    User Profile:
    - Cuisine: ${userProfile.cuisinePreferences?.join(', ')}
    - Cooking skill: ${userProfile.cookingSkillLevel}
    - Max time: ${userProfile.maxCookingTime} minutes
    - Dietary: ${userProfile.dietaryRestrictions?.join(', ')}
    - Calories: ${userProfile.calorieTarget} per meal

    Requirements:
    1. Use as many available ingredients as possible
    2. Add only 1-2 missing ingredients
    3. Provide clear instructions
    4. Calculate nutrition
    5. Make it delicious!

    Format as JSON:
    {
      "name": "Recipe Name",
      "description": "Brief description",
      "ingredients": [{"name": "...", "amount": "...", "unit": "..."}],
      "instructions": ["step 1", "step 2", ...],
      "prepTime": X,
      "cookTime": Y,
      "difficulty": "simple",
      "cuisine": "...",
      "nutrition": {"calories": X, "protein": Y, "carbs": Z, "fat": W}
    }
  `

  // Call through our proxy to hide API key
  const response = await fetch('/api/llm/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt })
  })

  if (!response.ok) {
    throw new Error('Recipe generation failed')
  }

  return await response.json()
}
```

### **Serverless API Proxy (for LLM calls)**

```typescript
// pages/api/llm/generate.ts
import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { prompt } = req.body

    const response = await fetch('https://api.xiaomimimo.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.XIAOMIMIMO_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo', // or whatever model is available
        messages: [
          { role: 'system', content: 'You are a helpful recipe assistant.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    })

    const data = await response.json()

    // Extract the recipe JSON from the response
    const recipeText = data.choices[0].message.content

    // Parse JSON (clean up if needed)
    let recipe
    try {
      // Try to extract JSON from the response
      const jsonMatch = recipeText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        recipe = JSON.parse(jsonMatch[0])
      } else {
        recipe = JSON.parse(recipeText)
      }
    } catch (parseError) {
      return res.status(500).json({
        error: 'Failed to parse LLM response',
        rawResponse: recipeText
      })
    }

    res.status(200).json(recipe)

  } catch (error) {
    console.error('LLM API error:', error)
    res.status(500).json({ error: 'LLM generation failed' })
  }
}
```

## Docker-First Development Workflow

### **1. Initial Setup (One-time)**
```bash
# Clone repo
git clone <repo> dietai-app
cd dietai-app

# Run setup script
make setup

# Install dependencies
npm install

# Start development
make dev
```

### **2. Daily Development**
```bash
# Start everything
make dev

# Or with AI model server
make dev-ai

# View logs
make logs

# Stop everything
make stop
```

### **3. Database Management**
```bash
# Access PostgreSQL directly
docker exec -it dietai_postgres psql -U dietai -d dietai_dev

# View Redis data
docker exec -it dietai_redis redis-cli

# Reset database
make clean && make setup
```

### **4. Testing**
```bash
# Run all tests
make test

# Run with coverage
npm run test:coverage

# E2E tests
npm run test:e2e
```

## Cost-Optimized Deployment Strategy

### **Option 1: Pure Static (FREE)**
```
Frontend: Cloudflare Pages (FREE)
API: Cloudflare Workers (FREE tier: 100k requests/day)
Database: Supabase Free Tier
AI: Xiaomimimo API (pay per use)
Total: $0-20/month
```

### **Option 2: Minimal Server ($5-15/month)**
```
Frontend: Vercel Hobby (FREE)
API: Vercel Hobby (FREE)
Database: Railway PostgreSQL ($5/month)
AI: Xiaomimimo API ($10-30/month)
Total: $15-45/month
```

### **Option 3: Self-Hosted ($10-20/month)**
```
Frontend: Cloudflare Pages (FREE)
API: Railway/Docker ($5/month)
Database: Railway PostgreSQL ($5/month)
AI: Xiaomimimo API ($10-30/month)
Image: Self-hosted model ($0)
Total: $20-40/month
```

## Updated Implementation Plan (Cost-Optimized)

### **Phase 1: MVP (Weeks 1-3) - $0/month**
- [ ] Setup Docker environment
- [ ] Client-side Next.js app with static export
- [ ] Authentication with localStorage tokens
- [ ] Basic recipe database (50 recipes)
- [ ] Rule-based recommendations (client-side)
- [ ] Daily check-in (client-side, sync to API)
- [ ] Deploy to Cloudflare Pages

### **Phase 2: AI Integration (Weeks 4-6) - $10-30/month**
- [ ] Integrate Xiaomimimo API for recipe generation
- [ ] Client-side LLM calls via proxy
- [ ] User preference tracking
- [ ] Basic shopping list generation
- [ ] Docker-based ML model for image recognition (optional)

### **Phase 3: Smart Features (Weeks 7-9) - $20-50/month**
- [ ] Advanced shopping list optimization
- [ ] Fridge-to-recipe matching (manual input first)
- [ ] Daily insights generation
- [ ] Email notifications (Resend free tier)

### **Phase 4: Scale & Polish (Weeks 10-12) - $20-50/month**
- [ ] Performance optimization
- [ ] PWA features
- [ ] Comprehensive testing
- [ ] Production deployment

## Key Changes Summary

### **✅ Cost Savings**
- **Serverless SSR → Static + CSR**: Save $20-40/month
- **OpenAI → Xiaomimimo**: Save $150-300/month
- **Cloud Vision → Self-hosted**: Save $100-200/month
- **Vercel Pro → Hobby/Free**: Save $20/month

### **✅ Development Benefits**
- **Docker Compose**: Single command setup
- **Local PostgreSQL**: No external dependencies for dev
- **Hot reloading**: Full Next.js dev experience
- **Easy testing**: All services local

### **✅ Production Benefits**
- **Scalable**: Static frontend scales infinitely
- **Flexible**: Easy to migrate to any provider
- **Cost-effective**: Pay only for what you use
- **Maintainable**: Simple Docker setup

This architecture gives you enterprise features at a fraction of the cost, with a development experience that's actually better than the expensive alternative!