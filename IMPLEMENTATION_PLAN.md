# Cost-Optimized Implementation Plan

## Quick Start (5 minutes)

```bash
# 1. Clone and setup
git clone <repo> dietai-app
cd dietai-app
make setup

# 2. Configure environment
# Edit .env.local with your Xiaomimimo API key

# 3. Start development
make dev

# 4. Open browser
# http://localhost:3000
```

## Phase 1: Foundation (Week 1-2) - $0/month

### Day 1-2: Project Setup & Docker

**Files to create:**
- `/package.json` - Dependencies
- `/tsconfig.json` - TypeScript config
- `/next.config.js` - Next.js config (static export)
- `/docker-compose.yml` - Docker setup
- `/setup.sh` - Setup script
- `/Makefile` - Development commands
- `/env.local.example` - Template

**Dependencies:**
```json
{
  "next": "14.x",
  "react": "18.x",
  "react-dom": "18.x",
  "@tanstack/react-query": "5.x",
  "zod": "3.x",
  "react-hook-form": "7.x",
  "lucide-react": "0.x",
  "class-variance-authority": "0.x",
  "clsx": "2.x",
  "tailwind-merge": "2.x",
  "@prisma/client": "5.x",
  "prisma": "5.x",
  "typescript": "5.x",
  "@types/node": "20.x",
  "@types/react": "18.x",
  "tailwindcss": "3.x",
  "postcss": "8.x",
  "autoprefixer": "10.x"
}
```

**Docker Setup:**
```yaml
# docker-compose.yml
version: '3.8'
services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: dietai
      POSTGRES_PASSWORD: dietai123
      POSTGRES_DB: dietai_dev
    ports: ["5432:5432"]
    volumes: [postgres_data:/var/lib/postgresql/data]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    volumes: [redis_data:/data]

volumes:
  postgres_data:
  redis_data:
```

### Day 3-4: Database & Authentication

**Database Schema:**
```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String?
  name      String?
  createdAt DateTime @default(now())

  profile   UserProfile?
  ratings   RecipeRating[]
  checkins  DailyCheckin[]
}

model UserProfile {
  id                String   @id @default(cuid())
  userId            String   @unique
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  age               Int?
  currentWeight     Float?
  targetWeight      Float?
  height            Float?
  gender            String?
  ethnicity         String?
  cuisinePreferences String[]
  dietaryRestrictions String[]
  allergies         String[]
  cookingSkillLevel String?
  maxCookingTime    Int?
  calorieTarget     Int?
  weightGoal        String?

  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}

model Recipe {
  id          String   @id @default(cuid())
  name        String
  description String?
  ingredients Json
  instructions Json
  prepTime    Int
  cookTime    Int
  difficulty  String
  cuisineType String
  mealType    String
  calories    Int?
  macros      Json?
  imageUrl    String?

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  ratings     RecipeRating[]
}

model RecipeRating {
  id          String   @id @default(cuid())
  userId      String
  recipeId    String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  recipe      Recipe   @relation(fields: [recipeId], references: [id], onDelete: Cascade)

  rating      Int
  feedbackText String?
  likedIngredients String[]
  dislikedIngredients String[]

  createdAt   DateTime @default(now())

  @@unique([userId, recipeId])
}

model DailyCheckin {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  date          DateTime
  weight        Float?
  adherenceScore Int?
  mood          String?
  notes         String?

  createdAt     DateTime @default(now())

  @@unique([userId, date])
}
```

**Authentication (Client-Side):**
```typescript
// lib/auth.ts
export const AuthService = {
  signup: async (email: string, password: string, name: string) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    })
    const data = await res.json()
    if (res.ok) {
      localStorage.setItem('auth_token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    }
    return data
  },

  login: async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (res.ok) {
      localStorage.setItem('auth_token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    }
    return data
  },

  logout: () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
    window.location.href = '/signin'
  },

  getToken: () => localStorage.getItem('auth_token'),

  getUser: () => {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  },

  isAuthenticated: () => !!localStorage.getItem('auth_token')
}
```

### Day 5-7: Basic Recipe System

**Recipe Data Structure:**
```typescript
// data/recipes.ts
export const RECIPES = [
  {
    id: '1',
    name: 'Mediterranean Chickpea Bowl',
    description: 'Healthy and filling bowl with chickpeas, vegetables, and tahini dressing',
    ingredients: [
      { name: 'chickpeas', amount: '400', unit: 'g' },
      { name: 'cucumber', amount: '1', unit: 'whole' },
      { name: 'tomato', amount: '2', unit: 'whole' },
      { name: 'olive oil', amount: '2', unit: 'tbsp' },
      { name: 'lemon', amount: '1', unit: 'whole' }
    ],
    instructions: [
      'Drain and rinse chickpeas',
      'Chop cucumber and tomato',
      'Mix vegetables in a bowl',
      'Add chickpeas',
      'Drizzle with olive oil and lemon juice',
      'Season with salt and pepper'
    ],
    prepTime: 10,
    cookTime: 0,
    difficulty: 'simple',
    cuisineType: 'Mediterranean',
    mealType: 'lunch',
    calories: 350,
    macros: { protein: 15, carbs: 45, fat: 12 },
    imageUrl: '/images/chickpea-bowl.jpg'
  },
  // ... 49 more recipes
]
```

**Basic Recommendation Engine:**
```typescript
// lib/recommendations/basic.ts
export function getRecommendations(userProfile: any, allRecipes: any[]) {
  let filtered = [...allRecipes]

  // Filter by allergies
  if (userProfile.allergies?.length > 0) {
    filtered = filtered.filter(recipe => {
      const recipeIngredients = recipe.ingredients.map(i => i.name.toLowerCase())
      return !recipeIngredients.some(ing =>
        userProfile.allergies.some(allergy =>
          ing.includes(allergy.toLowerCase())
        )
      )
    })
  }

  // Filter by dietary restrictions
  if (userProfile.dietaryRestrictions?.includes('vegetarian')) {
    filtered = filtered.filter(r => !r.ingredients.some(i =>
      ['chicken', 'beef', 'fish', 'pork'].includes(i.name.toLowerCase())
    ))
  }

  // Filter by cooking time
  if (userProfile.maxCookingTime) {
    filtered = filtered.filter(r =>
      (r.prepTime + r.cookTime) <= userProfile.maxCookingTime
    )
  }

  // Filter by meal type
  if (userProfile.preferredMealTypes?.length > 0) {
    filtered = filtered.filter(r =>
      userProfile.preferredMealTypes.includes(r.mealType)
    )
  }

  // Sort by cuisine preference
  if (userProfile.cuisinePreferences?.length > 0) {
    filtered.sort((a, b) => {
      const aMatch = userProfile.cuisinePreferences.includes(a.cuisineType) ? 1 : 0
      const bMatch = userProfile.cuisinePreferences.includes(b.cuisineType) ? 1 : 0
      return bMatch - aMatch
    })
  }

  // Sort by difficulty matching skill level
  if (userProfile.cookingSkillLevel) {
    const skillOrder = { beginner: 0, intermediate: 1, advanced: 2 }
    const targetSkill = skillOrder[userProfile.cookingSkillLevel]

    filtered.sort((a, b) => {
      const aSkill = skillOrder[a.difficulty]
      const bSkill = skillOrder[b.difficulty]
      return Math.abs(aSkill - targetSkill) - Math.abs(bSkill - targetSkill)
    })
  }

  return filtered.slice(0, 5) // Return top 5
}
```

## Phase 2: AI Integration (Week 3-4) - $10-30/month

### Day 8-10: Xiaomimimo API Integration

**LLM Service:**
```typescript
// lib/ai/llm.ts
const XIAOMIMIMO_API_URL = process.env.NEXT_PUBLIC_XIAOMIMIMO_API_URL || 'https://api.xiaomimimo.com/v1'
const API_KEY = process.env.NEXT_PUBLIC_XIAOMIMIMO_API_KEY

export async function generateRecipe(
  ingredients: string[],
  userProfile: any,
  missing: string[] = []
) {
  const prompt = `
    Create a healthy, delicious recipe using these ingredients:

    Available: ${ingredients.join(', ')}
    Can add (optional): ${missing.join(', ')}

    User Profile:
    - Cuisine: ${userProfile.cuisinePreferences?.join(', ') || 'any'}
    - Cooking skill: ${userProfile.cookingSkillLevel || 'intermediate'}
    - Max time: ${userProfile.maxCookingTime || 45} minutes
    - Dietary: ${userProfile.dietaryRestrictions?.join(', ') || 'none'}
    - Allergies: ${userProfile.allergies?.join(', ') || 'none'}
    - Target calories: ${userProfile.calorieTarget || 500} per meal

    Requirements:
    1. Use primarily the available ingredients
    2. Add only 1-2 ingredients if needed
    3. Provide clear, step-by-step instructions
    4. Include prep time and cook time
    5. Calculate approximate nutrition (calories, protein, carbs, fat)
    6. Make it flavorful and appealing

    Return ONLY valid JSON in this format:
    {
      "name": "Recipe Name",
      "description": "Brief description",
      "ingredients": [
        {"name": "ingredient", "amount": "100", "unit": "g"}
      ],
      "instructions": ["step 1", "step 2"],
      "prepTime": 10,
      "cookTime": 20,
      "difficulty": "simple",
      "cuisine": "Mediterranean",
      "nutrition": {"calories": 400, "protein": 20, "carbs": 50, "fat": 15}
    }
  `

  try {
    const response = await fetch(`${XIAOMIMIMO_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are a helpful recipe assistant that returns only JSON.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    })

    const data = await response.json()
    const content = data.choices[0].message.content

    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Invalid response format')

    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error('LLM Error:', error)
    throw error
  }
}

export async function generateInsights(userProfile: any, history: any[]) {
  const prompt = `
    Analyze this user's diet progress and provide 3 helpful insights:

    Profile: ${JSON.stringify(userProfile)}
    Recent check-ins: ${JSON.stringify(history.slice(-7))}

    Provide insights about:
    1. Progress toward goals
    2. Recipe preferences discovered
    3. Suggestions for improvement

    Return as JSON array:
    {
      "insights": [
        {"title": "...", "message": "...", "type": "progress|preference|suggestion"}
      ]
    }
  `

  const response = await fetch(`${XIAOMIMIMO_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are a helpful health coach.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.8,
      max_tokens: 500
    })
  })

  const data = await response.json()
  const content = data.choices[0].message.content
  const jsonMatch = content.match(/\{[\s\S]*\}/)

  return JSON.parse(jsonMatch[0])
}
```

### Day 11-14: Shopping List & Fridge Features

**Shopping List Generator:**
```typescript
// lib/shopping/generator.ts
export function generateShoppingList(recipes: any[], fridgeItems: any[] = []) {
  const ingredients: Record<string, { amount: number; unit: string; category: string }> = {}

  // Aggregate ingredients
  recipes.forEach(recipe => {
    recipe.ingredients.forEach((ing: any) => {
      const key = ing.name.toLowerCase()

      if (ingredients[key]) {
        // Convert and add amounts
        const converted = convertUnits(ing.amount, ing.unit, ingredients[key].unit)
        ingredients[key].amount += converted
      } else {
        ingredients[key] = {
          amount: parseFloat(ing.amount),
          unit: ing.unit,
          category: categorizeIngredient(ing.name)
        }
      }
    })
  })

  // Subtract fridge items
  fridgeItems.forEach(item => {
    const key = item.name.toLowerCase()
    if (ingredients[key]) {
      const fridgeAmount = convertUnits(item.amount, item.unit, ingredients[key].unit)
      ingredients[key].amount = Math.max(0, ingredients[key].amount - fridgeAmount)
    }
  })

  // Filter out zero amounts
  const finalList = Object.entries(ingredients)
    .filter(([_, data]) => data.amount > 0)
    .map(([name, data]) => ({
      name,
      amount: Math.ceil(data.amount * 10) / 10, // Round up
      unit: data.unit,
      category: data.category,
      storeSection: getStoreSection(name)
    }))

  // Sort by store section
  return finalList.sort((a, b) => a.storeSection.localeCompare(b.storeSection))
}

function convertUnits(amount: number, from: string, to: string): number {
  const conversions: any = {
    'g': { 'kg': 0.001, 'lb': 0.0022 },
    'kg': { 'g': 1000, 'lb': 2.2 },
    'ml': { 'l': 0.001, 'cup': 0.0042 },
    'cup': { 'ml': 236.6, 'tbsp': 16 }
  }

  if (from === to) return amount
  return (conversions[from]?.[to] || 1) * amount
}

function categorizeIngredient(name: string): string {
  const categories: Record<string, string[]> = {
    'protein': ['chicken', 'beef', 'fish', 'tofu', 'eggs', 'beans'],
    'vegetable': ['tomato', 'onion', 'garlic', 'spinach', 'broccoli'],
    'fruit': ['apple', 'banana', 'lemon', 'orange'],
    'grain': ['rice', 'pasta', 'bread', 'quinoa'],
    'dairy': ['milk', 'cheese', 'yogurt', 'butter'],
    'pantry': ['oil', 'salt', 'pepper', 'flour', 'sugar']
  }

  const lower = name.toLowerCase()
  for (const [category, items] of Object.entries(categories)) {
    if (items.some(item => lower.includes(item))) return category
  }
  return 'other'
}

function getStoreSection(name: string): string {
  const sections: Record<string, string[]> = {
    'produce': ['tomato', 'onion', 'garlic', 'spinach', 'apple', 'banana', 'lemon'],
    'meat': ['chicken', 'beef', 'fish', 'pork'],
    'dairy': ['milk', 'cheese', 'yogurt', 'butter', 'eggs'],
    'pantry': ['rice', 'pasta', 'oil', 'salt', 'pepper', 'flour', 'sugar', 'beans'],
    'frozen': ['frozen']
  }

  const lower = name.toLowerCase()
  for (const [section, items] of Object.entries(sections)) {
    if (items.some(item => lower.includes(item))) return section
  }
  return 'other'
}
```

## Phase 3: Smart Features (Week 5-6) - $20-40/month

### Day 15-18: Daily Learning & Feedback

**User Preference Tracking:**
```typescript
// lib/learning/tracker.ts
export class PreferenceTracker {
  private preferences: Map<string, number> = new Map()
  private ingredientWeights: Map<string, number> = new Map()

  constructor(userId: string) {
    this.userId = userId
    this.loadFromStorage()
  }

  updateFromRating(recipe: any, rating: number, likedIngredients: string[], dislikedIngredients: string[]) {
    // Update cuisine preferences
    const cuisineKey = `cuisine:${recipe.cuisineType}`
    const current = this.preferences.get(cuisineKey) || 0.5
    this.preferences.set(cuisineKey, current + (rating - 3) * 0.1)

    // Update ingredient weights
    likedIngredients.forEach(ing => {
      const current = this.ingredientWeights.get(ing) || 0.5
      this.ingredientWeights.set(ing, Math.min(0.9, current + 0.1))
    })

    dislikedIngredients.forEach(ing => {
      const current = this.ingredientWeights.get(ing) || 0.5
      this.ingredientWeights.set(ing, Math.max(0.1, current - 0.1))
    })

    this.saveToStorage()
  }

  getRecommendationScore(recipe: any): number {
    let score = 0.5

    // Cuisine match
    const cuisineScore = this.preferences.get(`cuisine:${recipe.cuisineType}`) || 0.5
    score += (cuisineScore - 0.5) * 0.3

    // Ingredient match
    let ingredientScore = 0
    recipe.ingredients.forEach((ing: any) => {
      const weight = this.ingredientWeights.get(ing.name) || 0.5
      ingredientScore += weight
    })
    score += (ingredientScore / recipe.ingredients.length - 0.5) * 0.3

    return Math.max(0, Math.min(1, score))
  }

  private loadFromStorage() {
    const stored = localStorage.getItem(`prefs_${this.userId}`)
    if (stored) {
      const data = JSON.parse(stored)
      this.preferences = new Map(data.preferences)
      this.ingredientWeights = new Map(data.ingredientWeights)
    }
  }

  private saveToStorage() {
    localStorage.setItem(`prefs_${this.userId}`, JSON.stringify({
      preferences: Array.from(this.preferences.entries()),
      ingredientWeights: Array.from(this.ingredientWeights.entries())
    }))
  }
}
```

### Day 19-21: Notifications & Insights

**Daily Insights Generator:**
```typescript
// lib/insights/generator.ts
export function generateDailyInsights(userProfile: any, history: any[]) {
  const insights: any[] = []

  // Weight trend
  const recentWeights = history
    .filter(h => h.weight)
    .slice(-7)
    .map(h => h.weight)

  if (recentWeights.length >= 3) {
    const trend = recentWeights[recentWeights.length - 1] - recentWeights[0]
    if (Math.abs(trend) > 0.5) {
      insights.push({
        title: trend < 0 ? 'Great Progress! 🎉' : 'Let\'s Adjust',
        message: trend < 0
          ? `You've lost ${Math.abs(trend).toFixed(1)}kg. Keep it up!`
          : `Weight increased by ${trend.toFixed(1)}kg. Consider adjusting portions.`,
        type: 'progress'
      })
    }
  }

  // Adherence patterns
  const avgAdherence = history
    .filter(h => h.adherenceScore)
    .slice(-7)
    .reduce((sum, h) => sum + h.adherenceScore, 0) / 7

  if (avgAdherence < 6) {
    insights.push({
      title: 'Simplify Your Plan',
      message: 'Your adherence suggests recipes might be too complex. Try simpler options!',
      type: 'suggestion'
    })
  }

  // Recipe preferences
  const likedCuisines = history
    .filter(h => h.recipe && h.rating >= 4)
    .map(h => h.recipe.cuisineType)
    .reduce((acc, cuisine) => {
      acc[cuisine] = (acc[cuisine] || 0) + 1
      return acc
    }, {} as Record<string, number>)

  const topCuisine = Object.entries(likedCuisines).sort((a, b) => b[1] - a[1])[0]
  if (topCuisine) {
    insights.push({
      title: `You Love ${topCuisine[0]}!`,
      message: `We'll send you more ${topCuisine[0]} recipes.`,
      type: 'preference'
    })
  }

  return insights.slice(0, 3)
}
```

## Phase 4: Polish & Launch (Week 7-8) - $20-40/month

### Day 22-24: UI/UX Optimization

**Mobile-First Components:**
```typescript
// components/ui/Button.tsx
import { cva } from 'class-variance-authority'

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'bg-blue-600 text-white hover:bg-blue-700',
        destructive: 'bg-red-600 text-white hover:bg-red-700',
        outline: 'border border-gray-300 hover:bg-gray-100',
        secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
        ghost: 'hover:bg-gray-100',
        link: 'text-blue-600 underline-offset-4 hover:underline'
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)

export function Button({ variant, size, className, ...props }: any) {
  return (
    <button
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  )
}
```

### Day 25-28: Testing & Deployment

**Test Script:**
```bash
#!/bin/bash
# scripts/test.sh

echo "Running tests..."

# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests (if Cypress installed)
if command -v cypress &> /dev/null; then
  npm run test:e2e
fi

echo "Tests complete!"
```

**Deployment Script:**
```bash
#!/bin/bash
# scripts/deploy.sh

echo "Building for production..."
npm run build

echo "Deploying to Cloudflare Pages..."
# Deploy static files
npx wrangler pages deploy .next/static --project-name=dietai

echo "Deploying API to Vercel..."
# Deploy serverless functions
vercel deploy --prod

echo "✅ Deployment complete!"
```

## Quick Reference Commands

```bash
# Setup (one-time)
make setup

# Daily development
make dev

# With AI services
make dev-ai

# Database operations
make migrate
make seed

# Testing
make test

# Deployment
make deploy

# Cleanup
make clean
```

## Environment Variables

```env
# .env.local (for development)

# Database
DATABASE_URL="postgresql://dietai:dietai123@localhost:5432/dietai_dev"
REDIS_URL="redis://localhost:6379"

# Authentication
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dev-secret-key-change-in-production"

# Xiaomimimo API
XIAOMIMIMO_API_KEY="your-key-here"
XIAOMIMIMO_API_URL="https://api.xiaomimimo.com/v1"

# Optional: Email (Resend)
RESEND_API_KEY=""

# Optional: Error tracking (Sentry)
SENTRY_DSN=""

# Optional: Image storage (Cloudinary)
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

## Cost Breakdown

| Service | Free Tier | Paid (1000 users) |
|---------|-----------|-------------------|
| **Frontend** | Cloudflare Pages (FREE) | $0 |
| **API** | Vercel Hobby (FREE) | $0 |
| **Database** | Supabase Free (500MB) | $5-25 |
| **AI (Xiaomimimo)** | Pay-per-use | $10-50 |
| **Email** | Resend (3,000/mo) | $0-20 |
| **Monitoring** | Sentry Free | $0 |
| **Total** | **$0/month** | **$15-95/month** |

## Success Metrics

- **Week 2**: Working MVP with 50 recipes
- **Week 4**: AI recipe generation active
- **Week 6**: 100+ users, 70% daily engagement
- **Week 8**: Production ready, cost < $50/month

This plan gets you from zero to production in 8 weeks with minimal costs and maximum learning!