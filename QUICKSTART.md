# 🚀 DietAI - 5 Minute Quick Start

Get your AI-powered diet app running in 5 minutes with **ZERO monthly costs** for development!

## 📋 Prerequisites

- **Docker Desktop** (free) - for PostgreSQL & Redis
- **Node.js 18+** (free) - for Next.js
- **Xiaomimimo API key** (pay-per-use) - for AI features

## ⚡ Step-by-Step Setup

### 1. Clone & Setup (1 minute)
```bash
# Clone the repository
git clone <repo> dietai-app
cd dietai-app

# Run setup script
make setup
```

The setup script will:
- ✅ Check Docker & Node.js
- ✅ Start PostgreSQL & Redis containers
- ✅ Install npm dependencies
- ✅ Generate Prisma client
- ✅ Run database migrations
- ✅ Create `.env.local` file

### 2. Configure Environment (1 minute)
```bash
# Edit the environment file
nano .env.local

# Add your Xiaomimimo API key:
XIAOMIMIMO_API_KEY="your-api-key-here"
```

**Get your API key:** Visit [Xiaomimimo API](https://api.xiaomimimo.com) and sign up.

### 3. Start Development (1 minute)
```bash
# Start the dev server
make dev
```

Your app will be running at: **http://localhost:3000**

### 4. Explore the App (2 minutes)

**First time user flow:**
1. Click "Sign Up" → Create account
2. Complete 5-step onboarding (30 seconds)
3. Get your first daily recipe recommendation
4. Rate recipes to improve AI suggestions
5. Generate shopping lists from selected recipes

**Try the fridge feature:**
```bash
# Optional: Start AI model server for image recognition
make dev-ai
```

## 🎯 What You Get

### **Core Features (Working Now)**
- ✅ User authentication (signup/login)
- ✅ 5-step onboarding wizard
- ✅ 50+ curated recipes
- ✅ Basic AI recommendations
- ✅ Daily check-in system
- ✅ Recipe rating & feedback
- ✅ Smart shopping lists
- ✅ Fridge inventory management

### **AI Features (With API Key)**
- 🤖 Recipe generation from ingredients
- 🤖 Daily insights & suggestions
- 🤖 Smart substitutions
- 🤖 Personalized recommendations

### **Cost Optimization**
- **Frontend**: Cloudflare Pages (FREE) or GitHub Pages (FREE)
- **API**: Vercel Hobby (FREE)
- **Database**: Docker locally, Supabase Free ($0) or Railway ($5)
- **AI**: Xiaomimimo API ($10-30/month for 1000 users)
- **Total**: **$0-35/month** vs $390-690 for traditional setup

## 🐳 Docker Commands

```bash
# Start all services
make docker-up

# Stop all services
make docker-down

# View logs
make docker-logs

# Access PostgreSQL directly
docker exec -it dietai_postgres psql -U dietai -d dietai_dev

# Access Redis
docker exec -it dietai_redis redis-cli
```

## 🛠️ Development Workflow

### **Daily Development**
```bash
# Start everything
make dev

# Make changes to code
# Hot reload automatically

# View database
make db-studio
```

### **Testing**
```bash
# Run all tests
make test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

### **Database Changes**
```bash
# After modifying schema.prisma
make db-migrate
make db-generate

# Seed with sample data
make db-seed
```

## 🚀 Deployment (Production)

### **Option 1: Free Tier (Recommended)**
```bash
# 1. Build for production
npm run build

# 2. Deploy frontend to Cloudflare Pages
npx wrangler pages deploy .next/static --project-name=dietai

# 3. Deploy API to Vercel (connect GitHub repo)
# Go to vercel.com → Import Git repo → Deploy
```

**Total Cost: $0/month**

### **Option 2: All-in-One Vercel**
```bash
# Connect GitHub repo to Vercel
# Automatic deployments on git push
# Free tier handles both frontend & API
```

**Total Cost: $0/month**

### **Option 3: Self-Hosted**
```bash
# Build Docker image
docker build -t dietai .

# Run with docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

**Total Cost: $5-20/month (VPS)**

## 💰 Cost Breakdown

| Component | Free Tier | 100 Users | 1000 Users |
|-----------|-----------|-----------|------------|
| **Frontend** | Cloudflare Pages | $0 | $0 |
| **API** | Vercel Hobby | $0 | $0 |
| **Database** | Supabase Free | $0 | $5-25 |
| **AI (Xiaomimimo)** | Pay-per-use | $2-5 | $10-50 |
| **Email** | Resend (3k/mo) | $0 | $0-20 |
| **Monitoring** | Sentry Free | $0 | $0 |
| **Total** | **$0/month** | **$2-5/month** | **$15-95/month** |

**vs Traditional Stack: $390-690/month** 💸

## 📱 Mobile App

The app is **PWA-ready**. Users can:
1. Open app in mobile browser
2. Tap "Share" → "Add to Home Screen"
3. Use like a native app!

## 🎯 Next Steps

### **Week 1: Foundation**
- [ ] Run setup and explore the app
- [ ] Add 10-20 custom recipes
- [ ] Customize onboarding questions
- [ ] Test authentication flow

### **Week 2: AI Integration**
- [ ] Get Xiaomimimo API key
- [ ] Test recipe generation
- [ ] Implement daily insights
- [ ] Add smart substitutions

### **Week 3: Smart Features**
- [ ] Shopping list optimization
- [ ] Fridge-to-recipe matching
- [ ] Budget calculations
- [ ] Waste reduction tips

### **Week 4: Polish & Launch**
- [ ] Mobile optimization
- [ ] Performance tuning
- [ ] User testing
- [ ] Production deployment

## 🔧 Troubleshooting

### **Docker Issues**
```bash
# Check if containers are running
docker-compose ps

# View logs
make docker-logs

# Restart services
make docker-down && make docker-up
```

### **Database Issues**
```bash
# Reset database
make clean
make setup

# Check connection
docker exec -it dietai_postgres psql -U dietai -d dietai_dev -c "SELECT 1;"
```

### **API Issues**
```bash
# Test Xiaomimimo API key
curl https://api.xiaomimimo.com/v1/models \
  -H "Authorization: Bearer $XIAOMIMIMO_API_KEY"
```

## 📚 Documentation

- **Full Architecture**: `COST_OPTIMIZED_ARCHITECTURE.md`
- **Implementation Plan**: `IMPLEMENTATION_PLAN.md`
- **API Reference**: Coming soon

## 🤝 Need Help?

1. **Check logs**: `make docker-logs`
2. **Read docs**: Check the markdown files
3. **Reset**: `make clean && make setup`
4. **Open issue**: GitHub issues

---

**Ready to build? Run `make setup` and let's get started! 🚀**