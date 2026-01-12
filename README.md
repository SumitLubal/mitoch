# DietAI - AI-Powered Diet & Recipe Assistant

A cost-optimized, AI-driven web application that provides personalized meal recommendations, smart shopping lists, and fridge-to-recipe features.

## 🚀 Quick Start (5 minutes)

```bash
# 1. Clone and setup
git clone <repo> dietai-app
cd dietai-app
make setup

# 2. Configure environment
cp .env.local.example .env.local
# Edit .env.local with your Xiaomimimo API key

# 3. Start development
make dev

# 4. Open browser
# http://localhost:3000
```

## 🏗️ Architecture

### **Cost-Optimized Stack**
- **Frontend**: Next.js 14 (Static Export + CSR) → **FREE** on Cloudflare Pages
- **API**: Next.js API Routes (Serverless) → **FREE** on Vercel
- **Database**: PostgreSQL + Redis (Docker) → **$0** locally, **$5-25** production
- **AI**: Xiaomimimo API (OpenAI-compatible) → **$10-50** per month
- **Total Cost**: **$0-75/month** (vs $390-690 for traditional setup)

### **Key Features**
- ✅ Personalized recipe recommendations
- ✅ Daily check-in with learning loop
- ✅ Smart shopping lists with budget optimization
- ✅ Fridge-to-recipe AI (manual input + image recognition)
- ✅ Progress tracking & insights
- ✅ Mobile-first PWA

## 📁 Project Structure

```
/app/                    # Next.js app router (client-side)
├── (auth)/             # Authentication pages
├── (onboarding)/       # Multi-step onboarding
├── (dashboard)/        # Main app pages
├── api/                # Serverless API routes
└── layout.tsx

/lib/                   # Client-side utilities
├── api/               # API client functions
├── auth.ts            # Authentication
├── hooks/             # React hooks
└── utils/             # Utilities

/components/            # UI components
├── ui/                # shadcn/ui components
├── auth/              # Auth forms
├── recipes/           # Recipe components
└── daily/             # Daily check-in

/prisma/                # Database schema
├── schema.prisma
└── seed.ts

/docker/                # Docker configuration
├── docker-compose.yml
└── postgres-init.sql

/data/                  # Static data
└── recipes.json        # Initial recipes
```

## 🐳 Docker Development

### **Start Everything**
```bash
# Start database services
make docker:up

# Start development server
make dev

# Or combined
make dev-ai  # with AI model server
```

### **Database Management**
```bash
# Access PostgreSQL
docker exec -it dietai_postgres psql -U dietai -d dietai_dev

# View Redis data
docker exec -it dietai_redis redis-cli

# View logs
make docker:logs

# Stop services
make docker:down
```

### **Database Operations**
```bash
# Generate Prisma client
make db:generate

# Run migrations
make db:migrate

# Seed database
make db:seed

# Open Prisma Studio
make db:studio
```

## 🔧 Development Commands

| Command | Description |
|---------|-------------|
| `make setup` | One-time setup |
| `make dev` | Start dev server |
| `make dev-ai` | Start with AI services |
| `make test` | Run tests |
| `make build` | Build for production |
| `make deploy` | Deploy to production |
| `make clean` | Reset everything |

## 🤖 AI Integration

### **Xiaomimimo API**
The app uses Xiaomimimo API (OpenAI-compatible) for:
- Recipe generation from ingredients
- Daily insights and recommendations
- Smart substitutions

**Setup:**
1. Get API key from Xiaomimimo
2. Add to `.env.local`: `XIAOMIMIMO_API_KEY="your-key"`
3. All LLM calls go through `/api/llm/generate` proxy

### **Image Recognition (Optional)**
```bash
# Start AI model server
make dev-ai

# Or manually
docker-compose --profile ai up -d
```

## 📊 Cost Breakdown

| Component | Free Tier | 1000 Users |
|-----------|-----------|------------|
| Frontend | Cloudflare Pages | $0 |
| API | Vercel Hobby | $0 |
| Database | Supabase Free | $5-25 |
| AI | Xiaomimimo API | $10-50 |
| Email | Resend (3k/mo) | $0-20 |
| Monitoring | Sentry Free | $0 |
| **Total** | **$0/month** | **$15-95/month** |

## 🚀 Deployment

### **Option 1: Cloudflare Pages + Vercel (FREE)**

```bash
# Build
npm run build

# Deploy frontend to Cloudflare Pages
npx wrangler pages deploy .next/static --project-name=dietai

# Deploy API to Vercel
vercel deploy --prod
```

### **Option 2: All-in-One Vercel**

```bash
# Connect GitHub repo to Vercel
# Automatic deployments on git push
```

### **Option 3: Self-Hosted**

```bash
# Build Docker image
docker build -t dietai .

# Run with PostgreSQL
docker-compose -f docker-compose.prod.yml up -d
```

## 🔐 Environment Variables

```bash
# Copy template
cp .env.local.example .env.local

# Required
XIAOMIMIMO_API_KEY="your-key"
DATABASE_URL="postgresql://..."

# Optional
RESEND_API_KEY="..."
SENTRY_DSN="..."
CLOUDINARY_CLOUD_NAME="..."
```

## 📱 PWA Setup

The app is PWA-ready. Add to home screen for mobile experience:

1. Build for production: `npm run build`
2. Serve from HTTPS domain
3. Users will see "Add to Home Screen" prompt

## 🧪 Testing

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

## 🎯 Success Metrics

- **Week 2**: Working MVP with 50 recipes
- **Week 4**: AI recipe generation active
- **Week 6**: 100+ users, 70% daily engagement
- **Week 8**: Production ready, cost < $50/month

## 📚 Documentation

- **Architecture**: `COST_OPTIMIZED_ARCHITECTURE.md`
- **Implementation Plan**: `IMPLEMENTATION_PLAN.md`
- **API Reference**: `/docs/api.md` (coming soon)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - feel free to use for personal or commercial projects.

## 🆘 Support

For issues or questions:
- Check the documentation
- Open a GitHub issue
- Join our Discord (coming soon)

---

**Built with ❤️ for cost-conscious developers**