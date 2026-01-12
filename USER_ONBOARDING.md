# User Onboarding & Authentication Design

## Overview

This document details the user registration, authentication, and onboarding flow for the AI-powered diet and recipe recommendation system.

## 1. Authentication System

### 1.1 Tech Stack
- **Framework**: NextAuth.js v4
- **Database**: Prisma + PostgreSQL
- **Session**: JWT tokens (access + refresh)
- **Security**: Password hashing with bcrypt, CSRF protection

### 1.2 Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    New User Landing                         │
│              / (Home) or /auth/signup                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Email & Password Entry                         │
│  • Email validation                                         │
│  • Password strength requirements                           │
│  • Terms of service acceptance                              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Email Verification                             │
│  • Send verification email (Resend)                         │
│  • Generate unique token (expires 24h)                      │
│  • Store verification status                               │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Onboarding Wizard                              │
│  • 5-step progressive profiling                             │
│  • Save progress after each step                            │
│  • Skip allowed (with defaults)                             │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Account Created                                │
│  • Welcome email with tips                                 │
│  • First daily recommendation generated                     │
│  • Redirect to dashboard                                    │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 Social Authentication

**Supported Providers**:
- Google OAuth
- Apple Sign-in (iOS compatibility)
- Email/Password (primary)

**NextAuth.js Configuration**:
```typescript
// pages/api/auth/[...nextauth].ts
import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import AppleProvider from "next-auth/providers/apple"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcrypt"

export default NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    AppleProvider({
      clientId: process.env.APPLE_CLIENT_ID,
      clientSecret: process.env.APPLE_CLIENT_SECRET,
    }),
    CredentialsProvider({
      name: "Email/Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { profile: true }
        })

        if (!user || !user.password) return null

        const isValid = await bcrypt.compare(credentials.password, user.password)
        if (!isValid) return null

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          profile: user.profile
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id
        token.profile = user.profile
      }
      return token
    },
    async session({ session, token }) {
      session.user.id = token.id
      session.user.profile = token.profile
      return session
    }
  },
  pages: {
    signIn: "/auth/signin",
    signUp: "/auth/signup",
    verifyRequest: "/auth/verify",
    error: "/auth/error",
  },
})
```

## 2. Onboarding Flow Design

### 2.1 Progressive Profiling (5 Steps)

**Step 1: Basic Information**
```typescript
interface BasicInfo {
  name: string
  age: number
  gender: "male" | "female" | "other"
  height: number // cm
  currentWeight: number // kg
  targetWeight: number // kg
}
```

**UI**: Clean form with progress indicator (20%)
**Validation**: Age 13-100, Weight 30-300kg, Height 100-250cm

**Step 2: Dietary Preferences**
```typescript
interface DietaryPrefs {
  ethnicity: string // "Indian", "Chinese", "Mediterranean", etc.
  cuisinePreferences: string[] // Multi-select
  dietaryRestrictions: string[] // ["vegetarian", "vegan", "gluten-free", "keto", "paleo"]
  allergies: string[] // ["peanuts", "shellfish", "dairy", "soy"]
}
```

**UI**: Tag-based multi-select with search
**Smart Suggestions**: Based on ethnicity selection

**Step 3: Health Goals**
```typescript
interface HealthGoals {
  weightGoal: "lose" | "maintain" | "gain"
  calorieTarget: number // Auto-calculated or manual
  proteinTarget: number // grams/day
  pace: "slow" | "moderate" | "fast" // For weight change
}
```

**Auto-Calculation**:
```typescript
function calculateCalorieTarget(profile) {
  const { age, gender, height, currentWeight, targetWeight, weightGoal } = profile

  // BMR calculation (Mifflin-St Jeor)
  let bmr
  if (gender === "male") {
    bmr = 10 * currentWeight + 6.25 * height - 5 * age + 5
  } else {
    bmr = 10 * currentWeight + 6.25 * height - 5 * age - 161
  }

  // Activity multiplier (sedentary for start)
  const tdee = bmr * 1.2

  // Adjust for goal
  const deficit = {
    lose: -500,    // 0.5kg/week
    maintain: 0,
    gain: +300     // 0.25kg/week
  }[weightGoal]

  return Math.round(tdee + deficit)
}
```

**Step 4: Cooking Lifestyle**
```typescript
interface CookingLifestyle {
  cookingSkillLevel: "beginner" | "intermediate" | "advanced"
  maxCookingTime: number // minutes per meal
  preferredMealTypes: string[] // ["breakfast", "lunch", "dinner", "snack"]
  kitchenEquipment: string[] // ["oven", "blender", "air_fryer"]
}
```

**UI**: Slider for cooking time, skill level buttons

**Step 5: Daily Routine**
```typescript
interface DailyRoutine {
  wakeTime: string // "07:00"
  sleepTime: string // "23:00"
  mealTimes: {
    breakfast: string
    lunch: string
    dinner: string
  }
  notificationPreferences: {
    dailyCheckin: boolean
    recipeReminder: boolean
    shoppingList: boolean
  }
}
```

**UI**: Time pickers, notification toggles

### 2.2 Onboarding UI Components

**Progress Bar Component**:
```typescript
// components/onboarding/ProgressStepper.tsx
export function ProgressStepper({ currentStep }: { currentStep: number }) {
  const steps = [
    "Basic Info",
    "Dietary",
    "Health Goals",
    "Lifestyle",
    "Routine"
  ]

  return (
    <div className="w-full">
      <div className="flex justify-between mb-2">
        {steps.map((step, index) => (
          <div key={step} className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              index < currentStep ? "bg-green-500" :
              index === currentStep ? "bg-blue-500" : "bg-gray-300"
            }`}>
              {index < currentStep ? "✓" : index + 1}
            </div>
            <span className="text-xs mt-1">{step}</span>
          </div>
        ))}
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all"
          style={{ width: `${(currentStep / steps.length) * 100}%` }}
        />
      </div>
    </div>
  )
}
```

**Step 1 Component Example**:
```typescript
// components/onboarding/Step1BasicInfo.tsx
export function Step1BasicInfo({ formData, updateFormData }) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Let's get to know you</h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label>Age</label>
          <input
            type="number"
            value={formData.age || ""}
            onChange={(e) => updateFormData({ age: parseInt(e.target.value) })}
            min="13" max="100"
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label>Gender</label>
          <select
            value={formData.gender || ""}
            onChange={(e) => updateFormData({ gender: e.target.value })}
            className="w-full p-2 border rounded"
          >
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label>Height (cm)</label>
          <input
            type="number"
            value={formData.height || ""}
            onChange={(e) => updateFormData({ height: parseFloat(e.target.value) })}
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label>Current Weight (kg)</label>
          <input
            type="number"
            value={formData.currentWeight || ""}
            onChange={(e) => updateFormData({ currentWeight: parseFloat(e.target.value) })}
            className="w-full p-2 border rounded"
          />
        </div>

        <div className="col-span-2">
          <label>Target Weight (kg)</label>
          <input
            type="number"
            value={formData.targetWeight || ""}
            onChange={(e) => updateFormData({ targetWeight: parseFloat(e.target.value) })}
            className="w-full p-2 border rounded"
          />
        </div>
      </div>

      {formData.currentWeight && formData.targetWeight && (
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-blue-800">
            Target change: {Math.abs(formData.currentWeight - formData.targetWeight)} kg
          </p>
          <p className="text-xs text-blue-600 mt-1">
            We'll create a safe, sustainable plan for you
          </p>
        </div>
      )}
    </div>
  )
}
```

### 2.3 Smart Defaults & Skip Logic

**Skip Logic**:
- If user skips onboarding → Use defaults based on age/gender averages
- If user selects "vegetarian" → Auto-remove meat-based recipes
- If cooking time < 20 min → Only show simple recipes

**Default Values**:
```typescript
const defaultProfile = {
  age: 30,
  gender: "other",
  height: 170,
  currentWeight: 70,
  targetWeight: 70,
  ethnicity: "Western",
  cuisinePreferences: ["Italian", "American"],
  dietaryRestrictions: [],
  allergies: [],
  weightGoal: "maintain",
  calorieTarget: 2000,
  cookingSkillLevel: "intermediate",
  maxCookingTime: 45,
  preferredMealTypes: ["breakfast", "lunch", "dinner"],
  wakeTime: "07:00",
  sleepTime: "23:00",
  notificationPreferences: {
    dailyCheckin: true,
    recipeReminder: true,
    shoppingList: true
  }
}
```

## 3. Security & Privacy

### 3.1 Password Security

**Requirements**:
- Minimum 8 characters
- At least 1 uppercase, 1 lowercase, 1 number
- No common passwords (checked against HaveIBeenPwned)

**Implementation**:
```typescript
// lib/auth/password.ts
import bcrypt from "bcrypt"
import axios from "axios"

export async function validatePassword(password: string): Promise<{
  valid: boolean
  errors: string[]
}> {
  const errors: string[] = []

  if (password.length < 8) errors.push("Minimum 8 characters")
  if (!/[A-Z]/.test(password)) errors.push("At least one uppercase letter")
  if (!/[a-z]/.test(password)) errors.push("At least one lowercase letter")
  if (!/[0-9]/.test(password)) errors.push("At least one number")

  // Check against breached passwords
  const sha1 = crypto.createHash('sha1').update(password).digest('hex').toUpperCase()
  const prefix = sha1.substring(0, 5)
  const suffix = sha1.substring(5)

  const response = await axios.get(`https://api.pwnedpasswords.com/range/${prefix}`)
  if (response.data.includes(suffix)) {
    errors.push("This password has been compromised in data breaches")
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}
```

### 3.2 Session Management

**JWT Token Structure**:
```typescript
interface JWTToken {
  sub: string // user ID
  email: string
  name: string
  profile: UserProfile
  iat: number // issued at
  exp: number // expires at
  jti: string // unique token ID
}

// Access token: 15 minutes
// Refresh token: 30 days
```

**Token Refresh Flow**:
```typescript
// middleware.ts
export async function middleware(req: NextRequest) {
  const token = req.cookies.get("next-auth.session-token")

  if (!token) {
    return NextResponse.redirect(new URL("/auth/signin", req.url))
  }

  // Check if token needs refresh (expiring in < 5 min)
  const decoded = jwt.decode(token.value)
  const now = Date.now() / 1000

  if (decoded.exp - now < 300) {
    // Refresh token
    const newToken = await refreshAccessToken(decoded.sub)

    const response = NextResponse.next()
    response.cookies.set("next-auth.session-token", newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30 // 30 days
    })

    return response
  }

  return NextResponse.next()
}
```

### 3.3 Data Privacy (GDPR)

**User Rights Implementation**:
```typescript
// pages/api/user/delete.ts
export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)

  if (!session) {
    return res.status(401).json({ error: "Unauthorized" })
  }

  // Soft delete: anonymize personal data
  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      email: `deleted-${session.user.id}@deleted.com`,
      name: null,
      password: null,
      profile: {
        update: {
          age: null,
          currentWeight: null,
          targetWeight: null,
          // ... all PII
        }
      }
    }
  })

  // Hard delete after 30 days (cron job)
  await prisma.deletedUser.create({
    data: {
      userId: session.user.id,
      deleteRequestedAt: new Date(),
    }
  })

  // Delete session
  res.setHeader("Set-Cookie", "next-auth.session-token=; Max-Age=0; Path=/")

  res.json({ message: "Account deletion scheduled" })
}
```

**Data Export**:
```typescript
// pages/api/user/export.ts
export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)

  const userData = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: true,
      recipeRatings: true,
      dailyCheckins: true,
      shoppingLists: true,
    }
  })

  const exportData = {
    profile: userData.profile,
    interactions: userData.recipeRatings,
    progress: userData.dailyCheckins,
    shoppingHistory: userData.shoppingLists,
    exportDate: new Date().toISOString(),
  }

  res.setHeader("Content-Type", "application/json")
  res.setHeader("Content-Disposition", `attachment; filename="my-data.json"`)
  res.json(exportData)
}
```

## 4. Email Communication

### 4.1 Transactional Emails

**Using Resend**:
```typescript
// lib/email.ts
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendVerificationEmail(email: string, token: string) {
  const verifyUrl = `${process.env.NEXTAUTH_URL}/auth/verify?token=${token}`

  await resend.emails.send({
    from: "DietAI <noreply@dietai.app>",
    to: email,
    subject: "Verify your email address",
    html: `
      <h1>Welcome to DietAI!</h1>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${verifyUrl}" style="padding: 10px 20px; background: #3B82F6; color: white; text-decoration: none; border-radius: 5px;">Verify Email</a>
      <p>This link expires in 24 hours.</p>
    `
  })
}

export async function sendWelcomeEmail(email: string, name: string) {
  await resend.emails.send({
    from: "DietAI <noreply@dietai.app>",
    to: email,
    subject: "Welcome to DietAI! 🎉",
    html: `
      <h1>Welcome, ${name}!</h1>
      <p>Your personalized diet plan is ready. Here's what's next:</p>
      <ul>
        <li>Check your daily recipe recommendation</li>
        <li>Complete your first daily check-in</li>
        <li>Build your shopping list for the week</li>
      </ul>
      <a href="${process.env.NEXTAUTH_URL}/dashboard" style="padding: 10px 20px; background: #10B981; color: white; text-decoration: none; border-radius: 5px;">Get Started</a>
    `
  })
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${token}`

  await resend.emails.send({
    from: "DietAI <noreply@dietai.app>",
    to: email,
    subject: "Reset your password",
    html: `
      <h1>Password Reset</h1>
      <p>You requested a password reset. Click the link below:</p>
      <a href="${resetUrl}" style="padding: 10px 20px; background: #EF4444; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
      <p>This link expires in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `
  })
}
```

### 4.2 Email Templates

**Verification Email**:
- Subject: "Verify your email for DietAI"
- CTA: "Verify Email"
- Expiry: 24 hours

**Welcome Email**:
- Subject: "Welcome to DietAI! 🎉"
- Content: Getting started tips
- CTA: "View My Dashboard"

**Daily Reminder** (opt-in):
- Subject: "Your daily recipe is ready!"
- Content: Preview of today's recommendation
- CTA: "See Recipe"

**Weekly Shopping List**:
- Subject: "Your weekly shopping list"
- Content: Summary of ingredients needed
- CTA: "View Full List"

## 5. Error Handling & Edge Cases

### 5.1 Common Error Scenarios

**Email Already Exists**:
```typescript
// During signup
const existingUser = await prisma.user.findUnique({
  where: { email }
})

if (existingUser) {
  // Check if verified
  if (existingUser.emailVerified) {
    return { error: "Email already registered. Please sign in." }
  } else {
    // Resend verification email
    await sendVerificationEmail(email, existingUser.verificationToken)
    return { message: "Verification email resent. Please check your inbox." }
  }
}
```

**Invalid Verification Token**:
```typescript
// pages/auth/verify.tsx
const token = router.query.token

const verification = await prisma.verificationToken.findUnique({
  where: { token },
  include: { user: true }
})

if (!verification || verification.expires < new Date()) {
  return <ErrorPage message="Invalid or expired verification link" />
}

// Mark email as verified
await prisma.user.update({
  where: { id: verification.userId },
  data: { emailVerified: new Date() }
})

// Delete used token
await prisma.verificationToken.delete({ where: { token } })

// Redirect to onboarding
router.push("/onboarding")
```

**Forgot Password Flow**:
```typescript
// pages/api/auth/forgot-password.ts
const email = req.body.email

const user = await prisma.user.findUnique({ where: { email } })

if (user) {
  // Generate reset token
  const token = crypto.randomBytes(32).toString("hex")
  const expires = new Date(Date.now() + 3600000) // 1 hour

  await prisma.passwordResetToken.create({
    data: {
      email,
      token,
      expires
    }
  })

  await sendPasswordResetEmail(email, token)
}

// Always return success to prevent email enumeration
return res.json({ message: "If this email exists, a reset link has been sent." })
```

### 5.2 Rate Limiting

```typescript
// lib/rate-limit.ts
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL,
  token: process.env.UPSTASH_REDIS_TOKEN,
})

export async function rateLimit(
  identifier: string,
  limit: number = 5,
  window: number = 3600 // 1 hour
): Promise<{ allowed: boolean; remaining: number }> {
  const key = `rate_limit:${identifier}`
  const current = await redis.incr(key)

  if (current === 1) {
    await redis.expire(key, window)
  }

  return {
    allowed: current <= limit,
    remaining: Math.max(0, limit - current)
  }
}

// Usage in API
export default async function handler(req, res) {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress
  const rateLimit = await rateLimit(`signup:${ip}`, 3, 3600)

  if (!rateLimit.allowed) {
    return res.status(429).json({
      error: "Too many attempts. Please try again later."
    })
  }

  // Continue with signup...
}
```

## 6. Mobile & Cross-Platform

### 6.1 Responsive Design

**Mobile-First Onboarding**:
- Single-column layout
- Large touch targets (44px minimum)
- Keyboard-friendly navigation
- Progress indicator always visible

**Tablet/Desktop Enhancements**:
- Multi-column forms
- Keyboard shortcuts
- Side-by-side preview

### 6.2 PWA Support

**Manifest**:
```json
{
  "name": "DietAI - Personalized Diet Coach",
  "short_name": "DietAI",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3B82F6",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

**Service Worker**:
```typescript
// public/sw.js
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('dietai-v1').then((cache) => {
      return cache.addAll([
        '/',
        '/auth/signin',
        '/dashboard',
        '/_next/static/css/*.css',
        '/_next/static/chunks/*.js'
      ])
    })
  )
})

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request)
    })
  )
})
```

This comprehensive authentication and onboarding system provides a secure, user-friendly experience that collects essential information while respecting user privacy and providing flexibility to skip or customize preferences.