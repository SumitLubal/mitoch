# Daily Feedback & Learning Loop Design

## Overview

This document details the daily user engagement system, feedback collection, and machine learning adaptation mechanisms that power the personalized recipe recommendations.

## 1. Daily Check-in System

### 1.1 User Experience Flow

```
┌─────────────────────────────────────────────────────────────┐
│              Push Notification / Email Reminder             │
│  "Time for your daily check-in! See today's recipe 🍳"      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Daily Dashboard (Mobile-First)                 │
│  • Today's Recipe Recommendation                           │
│  • Quick Check-in Form                                     │
│  • Progress Visualization                                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Recipe Interaction                             │
│  • View recipe details                                     │
│  • Rate yesterday's recipe (if applicable)                 │
│  • Mark as cooked/skipped                                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Check-in Form (30 seconds)                     │
│  • Weight (optional)                                       │
│  • Adherence rating                                        │
│  • Mood/Feeling                                            │
│  • Quick feedback                                          │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              AI Learning Update                             │
│  • Update user embedding                                   │
  • Adjust tomorrow's recommendations                         │
│  • Generate insights                                       │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Daily Dashboard Components

**Today's Recipe Card**:
```typescript
interface DailyRecipeCard {
  recipe: {
    id: string
    name: string
    description: string
    imageUrl: string
    prepTime: number
    cookTime: number
    calories: number
    whyRecommended: string // AI explanation
  }
  personalization: {
    matchesCuisine: boolean
    matchesTime: boolean
    nutritionalFit: number
    similarityToLiked: number
  }
}
```

**Why Recommended Explanation**:
```typescript
function generateWhyRecommended(user, recipe) {
  const reasons = []

  if (recipe.cuisineType in user.cuisinePreferences) {
    reasons.push(`You enjoy ${recipe.cuisineType} cuisine`)
  }

  if (recipe.difficulty === user.cookingSkillLevel) {
    reasons.push(`Perfect for your ${recipe.difficulty} skill level`)
  }

  if ((recipe.prepTime + recipe.cookTime) <= user.maxCookingTime) {
    reasons.push(`Fits your ${user.maxCookingTime} minute time limit`)
  }

  const similarLiked = getSimilarLikedRecipes(user.id, recipe.id)
  if (similarLiked.length > 0) {
    reasons.push(`Similar to recipes you've loved`)
  }

  // Nutritional alignment
  const macroFit = calculateMacroAlignment(user, recipe)
  if (macroFit > 0.8) {
    reasons.push(`Great match for your nutritional goals`)
  }

  return reasons.slice(0, 3).join(" • ")
}
```

### 1.3 Quick Check-in Form

**UI Design**:
```typescript
// components/daily/QuickCheckin.tsx
export function QuickCheckin({ onComplete }) {
  const [step, setStep] = useState(0)
  const [data, setData] = useState({
    weight: null,
    adherence: null, // 1-10
    mood: null, // "great", "good", "okay", "poor"
    cookedYesterday: null, // boolean
    recipeRating: null, // 1-5
    likedIngredients: [],
    dislikedIngredients: []
  })

  const steps = [
    {
      title: "How's your weight today?",
      component: (
        <WeightInput
          value={data.weight}
          onChange={(w) => setData({...data, weight: w})}
        />
      )
    },
    {
      title: "How well did you follow the plan yesterday?",
      component: (
        <Slider
          min={1} max={10}
          value={data.adherence}
          onChange={(a) => setData({...data, adherence: a})}
          labels={["Not at all", "Perfectly"]}
        />
      )
    },
    {
      title: "How are you feeling today?",
      component: (
        <MoodSelector
          value={data.mood}
          onChange={(m) => setData({...data, mood: m})}
        />
      )
    },
    {
      title: "Did you cook yesterday's recipe?",
      component: (
        <YesNoToggle
          value={data.cookedYesterday}
          onChange={(cooked) => {
            setData({...data, cookedYesterday: cooked})
            if (!cooked) setStep(step + 2) // Skip rating
          }}
        />
      )
    },
    {
      title: "Rate yesterday's recipe",
      component: (
        <RecipeRating
          recipeId={yesterdayRecipeId}
          value={data.recipeRating}
          onRating={(r) => setData({...data, recipeRating: r})}
          onIngredients={(liked, disliked) => {
            setData({...data, likedIngredients: liked, dislikedIngredients: disliked})
          }}
        />
      )
    }
  ]

  return (
    <div className="max-w-md mx-auto p-4">
      <ProgressStepper current={step} total={steps.length} />
      <div className="mt-6">
        <h2 className="text-xl font-bold mb-4">{steps[step].title}</h2>
        {steps[step].component}
        <div className="flex gap-2 mt-6">
          {step > 0 && (
            <Button onClick={() => setStep(step - 1)} variant="outline">
              Back
            </Button>
          )}
          <Button onClick={() => {
            if (step < steps.length - 1) {
              setStep(step + 1)
            } else {
              onComplete(data)
            }
          }}>
            {step === steps.length - 1 ? "Complete" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  )
}
```

### 1.4 Ingredient-Level Feedback

**Interactive Ingredient Selector**:
```typescript
// components/rating/IngredientFeedback.tsx
export function IngredientFeedback({ recipe, onFeedback }) {
  const [selectedLiked, setSelectedLiked] = useState([])
  const [selectedDisliked, setSelectedDisliked] = useState([])

  const ingredients = recipe.ingredients.map(ing => ing.name)

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Tap ingredients you loved or disliked</p>

      <div className="flex flex-wrap gap-2">
        {ingredients.map(ingredient => {
          const isLiked = selectedLiked.includes(ingredient)
          const isDisliked = selectedDisliked.includes(ingredient)

          return (
            <button
              key={ingredient}
              onClick={() => {
                if (isLiked) {
                  setSelectedLiked(selectedLiked.filter(i => i !== ingredient))
                } else if (isDisliked) {
                  setSelectedDisliked(selectedDisliked.filter(i => i !== ingredient))
                  setSelectedLiked([...selectedLiked, ingredient])
                } else {
                  setSelectedLiked([...selectedLiked, ingredient])
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault()
                if (isDisliked) {
                  setSelectedDisliked(selectedDisliked.filter(i => i !== ingredient))
                } else if (isLiked) {
                  setSelectedLiked(selectedLiked.filter(i => i !== ingredient))
                  setSelectedDisliked([...selectedDisliked, ingredient])
                } else {
                  setSelectedDisliked([...selectedDisliked, ingredient])
                }
              }}
              className={`px-3 py-1 rounded-full text-sm ${
                isLiked ? "bg-green-100 text-green-800" :
                isDisliked ? "bg-red-100 text-red-800" :
                "bg-gray-100 text-gray-700"
              }`}
            >
              {ingredient} {isLiked ? "❤️" : isDisliked ? "👎" : ""}
            </button>
          )
        })}
      </div>

      <Button onClick={() => onFeedback(selectedLiked, selectedDisliked)}>
        Submit Feedback
      </Button>
    </div>
  )
}
```

## 2. Learning Loop Architecture

### 2.1 Real-time User Embedding Updates

**Immediate Updates (On Check-in)**:
```typescript
// lib/learning/embedding-updater.ts
export async function updateUserEmbeddingRealtime(userId: string, feedback: DailyFeedback) {
  // Get current embedding
  const currentEmbedding = await prisma.userEmbedding.findUnique({
    where: { userId }
  })

  if (!currentEmbedding) {
    // Create initial embedding from profile
    return await createInitialEmbedding(userId)
  }

  let vector = currentEmbedding.preferenceVector

  // Update based on recipe ratings
  for (const rating of feedback.ratings) {
    const recipe = await prisma.recipe.findUnique({ where: { id: rating.recipeId } })

    if (recipe && recipe.contentVector) {
      // Weighted update: higher rating = stronger influence
      const learningRate = (rating.rating / 5.0) * 0.15

      vector = vector.map((val, idx) =>
        val * (1 - learningRate) + recipe.contentVector[idx] * learningRate
      )
    }
  }

  // Update ingredient weights
  const ingredientWeights = currentEmbedding.ingredientWeights || {}

  feedback.likedIngredients.forEach(ing => {
    ingredientWeights[ing] = (ingredientWeights[ing] || 0.5) + 0.1
  })

  feedback.dislikedIngredients.forEach(ing => {
    ingredientWeights[ing] = (ingredientWeights[ing] || 0.5) - 0.1
  })

  // Normalize ingredient weights
  Object.keys(ingredientWeights).forEach(ing => {
    ingredientWeights[ing] = Math.max(0.1, Math.min(0.9, ingredientWeights[ing]))
  })

  // Save updated embedding
  await prisma.userEmbedding.update({
    where: { userId },
    data: {
      preferenceVector: vector,
      ingredientWeights: ingredientWeights,
      updatedAt: new Date()
    }
  })

  // Trigger recommendation refresh for tomorrow
  await generateTomorrowRecommendations(userId)

  return { vector, ingredientWeights }
}
```

### 2.2 Batch Learning (Weekly Retraining)

**Weekly Model Retraining**:
```typescript
// scripts/weekly-retrain.ts
export async function weeklyRetrain() {
  console.log("Starting weekly model retraining...")

  // 1. Collect training data from past week
  const trainingData = await prisma.trainingData.findMany({
    where: {
      timestamp: {
        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      }
    },
    include: {
      user: { include: { profile: true } },
      recipe: true
    }
  })

  console.log(`Collected ${trainingData.length} training samples`)

  // 2. Feature Engineering
  const features = trainingData.map(data => ({
    // User features
    userAge: data.user.profile?.age || 30,
    userWeight: data.user.profile?.currentWeight || 70,
    weightGoal: data.user.profile?.weightGoal,
    cookingSkill: data.user.profile?.cookingSkillLevel,

    // Recipe features
    recipeCuisine: data.recipe.cuisineType,
    recipeDifficulty: data.recipe.difficulty,
    recipeCalories: data.recipe.calories,
    prepTime: data.recipe.prepTime,

    // Interaction features
    rating: data.rating,
    timeOfDay: new Date(data.timestamp).getHours(),
    dayOfWeek: new Date(data.timestamp).getDay(),

    // Context features
    adherenceScore: data.userProfile?.adherenceScore,
    mood: data.userProfile?.mood
  }))

  // 3. Train LTR Model
  const ltrModel = await trainGradientBoostedModel(features)

  // 4. Validate
  const validationMetrics = await validateModel(ltrModel, features)

  if (validationMetrics.improvement > 0.05) {
    // 5. Deploy
    await deployModel(ltrModel, validationMetrics)

    // 6. A/B Test
    await startABTest(ltrModel)

    return { success: true, metrics: validationMetrics }
  } else {
    return { success: false, reason: "No significant improvement" }
  }
}

async function trainGradientBoostedModel(features) {
  const { XGBClassifier } = require('xgboost')

  const model = new XGBClassifier({
    max_depth: 6,
    learning_rate: 0.1,
    n_estimators: 100,
    objective: 'binary:logistic'
  })

  // Split features and labels
  const X = features.map(f => [
    f.userAge, f.userWeight,
    f.recipeCalories, f.prepTime,
    f.timeOfDay, f.dayOfWeek,
    f.adherenceScore
  ])

  const y = features.map(f => f.rating >= 4 ? 1 : 0) // Binary: liked or not

  await model.fit(X, y)

  return model
}
```

### 2.3 Recommendation Generation Pipeline

**Daily Batch Processing**:
```typescript
// lib/recommendations/daily-generator.ts
export async function generateDailyRecommendations(userId: string, date: Date = new Date()) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      userEmbedding: true,
      recipeRatings: {
        where: {
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        },
        orderBy: { createdAt: 'desc' },
        take: 20
      }
    }
  })

  if (!user || !user.profile) {
    throw new Error("User profile not found")
  }

  // Step 1: Candidate Generation
  const candidates = await getCandidateRecipes(user)

  // Step 2: Knowledge-based Filtering
  const filtered = knowledgeBaseFilter(candidates, user.profile)

  // Step 3: Scoring & Ranking
  const scored = await scoreRecipes(filtered, user)

  // Step 4: Diversity Selection
  const recommendations = selectDiverseRecipes(scored, 5)

  // Step 5: Save to Database
  for (const recipe of recommendations) {
    await prisma.dailyRecommendation.create({
      data: {
        userId: user.id,
        recipeId: recipe.id,
        date: date,
        shownAt: new Date()
      }
    })
  }

  return recommendations
}

async function getCandidateRecipes(user) {
  // Get recipes from multiple sources
  const [contentBased, collaborative, popular] = await Promise.all([
    // Content-based: Similar to liked recipes
    getContentBasedCandidates(user.id, 100),

    // Collaborative: Similar users liked
    getCollaborativeCandidates(user.id, 100),

    // Popular in user's region/demographic
    getPopularCandidates(user.profile, 50)
  ])

  // Combine and deduplicate
  const allCandidates = [...contentBased, ...collaborative, ...popular]
  const unique = Array.from(new Map(allCandidates.map(r => [r.id, r])).values())

  return unique
}

function knowledgeBaseFilter(recipes, profile) {
  return recipes.filter(recipe => {
    // Hard filters
    if (recipe.allergies && recipe.allergies.some(a => profile.allergies.includes(a))) {
      return false
    }

    if (recipe.prepTime + recipe.cookTime > profile.maxCookingTime) {
      return false
    }

    if (!recipe.mealType || !profile.preferredMealTypes.includes(recipe.mealType)) {
      return false
    }

    // Soft filters (don't remove, but score lower)
    let score = 1.0

    if (!profile.cuisinePreferences.includes(recipe.cuisineType)) {
      score *= 0.7
    }

    if (recipe.difficulty !== profile.cookingSkillLevel) {
      score *= 0.8
    }

    recipe._filterScore = score
    return true
  })
}

async function scoreRecipes(recipes, user) {
  const scored = []

  for (const recipe of recipes) {
    let score = 0

    // Content similarity (30%)
    if (user.userEmbedding?.preferenceVector && recipe.contentVector) {
      const similarity = cosineSimilarity(
        user.userEmbedding.preferenceVector,
        recipe.contentVector
      )
      score += similarity * 0.3
    }

    // Collaborative score (30%)
    const collabScore = await getCollaborativeScore(user.id, recipe.id)
    score += collabScore * 0.3

    // Nutritional alignment (20%)
    const nutritionScore = calculateNutritionAlignment(user.profile, recipe)
    score += nutritionScore * 0.2

    // Diversity boost (10%)
    const diversityScore = await calculateDiversityScore(user.id, recipe)
    score += diversityScore * 0.1

    // Filter score from knowledge base (10%)
    score *= (recipe._filterScore || 1.0)

    scored.push({ ...recipe, finalScore: score })
  }

  return scored.sort((a, b) => b.finalScore - a.finalScore)
}

function selectDiverseRecipes(scoredRecipes, count) {
  const selected = []
  const cuisines = new Set()
  const mealTypes = new Set()

  for (const recipe of scoredRecipes) {
    if (selected.length >= count) break

    // Diversity check: don't select too many from same cuisine/meal type
    if (cuisines.has(recipe.cuisineType) && cuisines.size >= 2) {
      continue
    }
    if (mealTypes.has(recipe.mealType) && mealTypes.size >= 2) {
      continue
    }

    selected.push(recipe)
    cuisines.add(recipe.cuisineType)
    mealTypes.add(recipe.mealType)
  }

  // If we don't have enough diverse recipes, fill with top scores
  while (selected.length < count && scoredRecipes.length > selected.length) {
    const next = scoredRecipes[selected.length]
    if (!selected.find(r => r.id === next.id)) {
      selected.push(next)
    }
  }

  return selected
}
```

## 3. Feedback Collection & Analysis

### 3.1 Multi-channel Feedback

**In-App Feedback**:
```typescript
// Real-time feedback during recipe viewing
export async function trackRecipeInteraction(userId: string, recipeId: string, action: string) {
  // Actions: 'view', 'save', 'share', 'start_cooking', 'complete_cooking'

  await prisma.recipeInteraction.create({
    data: {
      userId,
      recipeId,
      action,
      timestamp: new Date()
    }
  })

  // Update recipe popularity score
  await prisma.recipe.update({
    where: { id: recipeId },
    data: {
      popularityScore: {
        increment: action === 'complete_cooking' ? 5 : 1
      }
    }
  })
}
```

**Implicit Feedback Signals**:
```typescript
// Track implicit preferences
export async function trackImplicitFeedback(userId: string, signals: {
  timeSpentOnRecipe?: number
  scrolledToIngredients?: boolean
  scrolledToInstructions?: boolean
  clickedSave?: boolean
  shared?: boolean
  startedCooking?: boolean
}) {
  const score = calculateImplicitScore(signals)

  // Update user's implicit preference profile
  await prisma.userImplicitFeedback.upsert({
    where: { userId },
    update: {
      totalInteractions: { increment: 1 },
      avgTimeSpent: {
        set: await calculateNewAverage(userId, signals.timeSpentOnRecipe)
      },
      preferenceSignals: {
        push: score > 0.7 ? 'positive' : score < 0.3 ? 'negative' : 'neutral'
      }
    },
    create: {
      userId,
      totalInteractions: 1,
      avgTimeSpent: signals.timeSpentOnRecipe || 0,
      preferenceSignals: [score > 0.7 ? 'positive' : 'negative']
    }
  })
}

function calculateImplicitScore(signals) {
  let score = 0.5

  if (signals.timeSpentOnRecipe > 60) score += 0.2
  if (signals.scrolledToIngredients) score += 0.1
  if (signals.scrolledToInstructions) score += 0.1
  if (signals.clickedSave) score += 0.3
  if (signals.shared) score += 0.2
  if (signals.startedCooking) score += 0.4

  return Math.min(1.0, Math.max(0.0, score))
}
```

### 3.2 Sentiment Analysis

**Analyze Free-text Feedback**:
```typescript
// lib/ai/sentiment.ts
export async function analyzeFeedbackSentiment(feedbackText: string) {
  // Use lightweight sentiment analysis
  const positiveWords = ['delicious', 'amazing', 'great', 'love', 'yummy', 'perfect', 'easy']
  const negativeWords = ['bland', 'difficult', 'hard', 'disappointed', 'boring', 'complicated']

  const lowerText = feedbackText.toLowerCase()

  let score = 0
  positiveWords.forEach(word => {
    if (lowerText.includes(word)) score += 1
  })
  negativeWords.forEach(word => {
    if (lowerText.includes(word)) score -= 1
  })

  // Normalize to 0-1 scale
  const normalized = Math.max(0, Math.min(1, 0.5 + score * 0.1))

  // Extract specific feedback
  const ingredients = extractIngredientMentions(feedbackText)

  return {
    sentimentScore: normalized,
    isPositive: normalized > 0.6,
    isNegative: normalized < 0.4,
    mentionedIngredients: ingredients
  }
}

function extractIngredientMentions(text: string): string[] {
  // Simple pattern matching for ingredients
  const ingredientPattern = /\b(tomato|chicken|rice|spice|salt|pepper|garlic|onion)\b/gi
  const matches = text.match(ingredientPattern)
  return matches ? Array.from(new Set(matches.map(m => m.toLowerCase()))) : []
}
```

### 3.3 A/B Testing Framework

**Test Recommendation Strategies**:
```typescript
// lib/ab-testing/recommendation-test.ts
export async function startABTest(testName: string, variants: string[]) {
  // Assign users to variants
  const users = await prisma.user.findMany({
    where: { active: true },
    select: { id: true }
  })

  const assignments = {}
  users.forEach((user, index) => {
    assignments[user.id] = variants[index % variants.length]
  })

  // Create test record
  await prisma.aBTest.create({
    data: {
      name: testName,
      variants: variants,
      assignments: assignments,
      startDate: new Date(),
      metrics: {
        recipeRating: 0,
        dailyCheckinRate: 0,
        userRetention: 0
      }
    }
  })

  return assignments
}

export async function trackABTestMetric(
  testName: string,
  userId: string,
  metric: string,
  value: number
) {
  const test = await prisma.aBTest.findFirst({
    where: { name: testName, endDate: null }
  })

  if (!test) return

  const variant = test.assignments[userId]

  await prisma.aBTestMetric.create({
    data: {
      testName,
      userId,
      variant,
      metric,
      value,
      timestamp: new Date()
    }
  })
}

export async function evaluateABTest(testName: string) {
  const metrics = await prisma.aBTestMetric.groupBy({
    by: ['variant', 'metric'],
    where: { testName },
    _avg: { value: true },
    _count: true
  })

  // Statistical significance test
  const results = analyzeStatisticalSignificance(metrics)

  return results
}
```

## 4. Insights & Notifications

### 4.1 Daily Insights Generation

**Personalized Insights**:
```typescript
// lib/insights/daily-insights.ts
export async function generateDailyInsights(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      dailyCheckins: {
        orderBy: { date: 'desc' },
        take: 7
      },
      recipeRatings: {
        orderBy: { createdAt: 'desc' },
        take: 10
      }
    }
  })

  const insights = []

  // Weight trend
  if (user.dailyCheckins.length >= 3) {
    const weights = user.dailyCheckins
      .filter(c => c.weight)
      .map(c => c.weight)

    if (weights.length >= 2) {
      const trend = calculateTrend(weights)
      if (trend > 0.1) {
        insights.push({
          type: 'weight_gain',
          title: 'Weight trending up',
          message: `You've gained ${trend.toFixed(1)}kg over the past week. Let's adjust your plan?`,
          action: 'adjust_calories'
        })
      } else if (trend < -0.1) {
        insights.push({
          type: 'weight_loss',
          title: 'Great progress! 🎉',
          message: `You've lost ${Math.abs(trend).toFixed(1)}kg. Keep it up!`,
          action: 'celebrate'
        })
      }
    }
  }

  // Preference patterns
  const likedCuisines = user.recipeRatings
    .filter(r => r.rating >= 4)
    .map(r => r.recipe?.cuisineType)
    .filter(Boolean)

  if (likedCuisines.length > 0) {
    const topCuisine = getMostFrequent(likedCuisines)
    insights.push({
      type: 'preference',
      title: 'You love Italian food!',
      message: `We've noticed you rate Italian recipes highly. Want more?`,
      action: 'boost_cuisine'
    })
  }

  // Adherence patterns
  const avgAdherence = user.dailyCheckins
    .filter(c => c.adherenceScore)
    .reduce((sum, c) => sum + c.adherenceScore, 0) / user.dailyCheckins.length

  if (avgAdherence < 5) {
    insights.push({
      type: 'adherence',
      title: 'Need easier recipes?',
      message: `Your adherence score suggests recipes might be too complex. Try simpler options?`,
      action: 'simplify_recipes'
    })
  }

  // Ingredient discoveries
  const likedIngredients = new Set()
  const dislikedIngredients = new Set()

  user.recipeRatings.forEach(rating => {
    rating.likedIngredients?.forEach(ing => likedIngredients.add(ing))
    rating.dislikedIngredients?.forEach(ing => dislikedIngredients.add(ing))
  })

  if (likedIngredients.size > 0) {
    insights.push({
      type: 'ingredients',
      title: 'Your favorite ingredients',
      message: `You love: ${Array.from(likedIngredients).slice(0, 3).join(', ')}`,
      action: 'boost_ingredients'
    })
  }

  return insights
}
```

### 4.2 Smart Notifications

**Notification Triggers**:
```typescript
// lib/notifications/scheduler.ts
export async function sendDailyNotification(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true }
  })

  if (!user.profile?.notificationPreferences?.dailyCheckin) {
    return // User opted out
  }

  const insights = await generateDailyInsights(userId)
  const todayRecipe = await getTodaysRecipe(userId)

  // Personalize message
  let message = "Your daily check-in is ready! 🍳"

  if (insights.length > 0) {
    const topInsight = insights[0]
    message = topInsight.title + " - " + topInsight.message
  } else if (todayRecipe) {
    message = `Try today's ${todayRecipe.cuisineType} recipe: ${todayRecipe.name}`
  }

  // Send via push notification (if available) or email
  await sendPushNotification(userId, {
    title: "DietAI Daily",
    body: message,
    data: { screen: "daily-checkin" }
  })

  // Log notification
  await prisma.notification.create({
    data: {
      userId,
      type: 'daily_checkin',
      message,
      sentAt: new Date()
    }
  })
}

// Cron job: Run at 8 AM user's local time
// Use serverless function with timezone support
```

### 4.3 Progress Tracking & Milestones

**Milestone Detection**:
```typescript
// lib/progress/milestones.ts
export async function checkMilestones(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      dailyCheckins: {
        orderBy: { date: 'asc' }
      },
      recipeRatings: {
        where: { rating: { gte: 4 } }
      }
    }
  })

  const milestones = []

  // Weight milestones
  if (user.profile?.currentWeight && user.profile?.targetWeight) {
    const lost = user.profile.currentWeight - user.profile.targetWeight
    if (lost >= 5) {
      milestones.push({
        type: 'weight',
        title: '5kg Lost! 🎉',
        message: 'You\'re halfway to your goal!',
        badge: '5kg-down'
      })
    }
  }

  // Consistency milestones
  const checkinStreak = calculateStreak(user.dailyCheckins.map(c => c.date))
  if (checkinStreak >= 7) {
    milestones.push({
      type: 'streak',
      title: '7-Day Streak! 🔥',
      message: 'You\'ve checked in for 7 days straight!',
      badge: 'week-warrior'
    })
  }

  // Recipe rating milestones
  if (user.recipeRatings.length >= 10) {
    const avgRating = user.recipeRatings.reduce((sum, r) => sum + r.rating, 0) / user.recipeRatings.length

    if (avgRating >= 4.5) {
      milestones.push({
        type: 'rating',
        title: 'Food Critic! 🌟',
        message: 'Your average rating is 4.5+ stars!',
        badge: 'food-critic'
      })
    }
  }

  // Save and notify
  for (const milestone of milestones) {
    await prisma.milestone.create({
      data: {
        userId,
        type: milestone.type,
        title: milestone.title,
        message: milestone.message,
        badge: milestone.badge,
        achievedAt: new Date()
      }
    })

    // Send celebration notification
    await sendPushNotification(userId, {
      title: milestone.title,
      body: milestone.message,
      data: { screen: "milestones" }
    })
  }

  return milestones
}
```

## 5. Data Collection & Privacy

### 5.1 What We Track

**Explicit Feedback**:
- Recipe ratings (1-5 stars)
- Written feedback
- Ingredient likes/dislikes
- Would cook again (yes/no)

**Implicit Signals**:
- Time spent viewing recipe
- Scroll depth (ingredients, instructions)
- Save/share actions
- Recipe start/completion
- Daily check-in completion
- Weight tracking

**Contextual Data**:
- Time of day
- Day of week
- Device type
- Current location (if enabled)

### 5.2 Privacy Controls

**User Data Controls**:
```typescript
// pages/api/user/privacy.ts
export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)

  switch (req.method) {
    case 'GET':
      // Get privacy settings
      const settings = await prisma.userPrivacy.findUnique({
        where: { userId: session.user.id }
      })
      return res.json(settings)

    case 'PUT':
      // Update privacy settings
      const updated = await prisma.userPrivacy.upsert({
        where: { userId: session.user.id },
        update: req.body,
        create: { userId: session.user.id, ...req.body }
      })
      return res.json(updated)

    case 'DELETE':
      // Delete all tracking data
      await prisma.recipeInteraction.deleteMany({
        where: { userId: session.user.id }
      })
      await prisma.dailyCheckin.deleteMany({
        where: { userId: session.user.id }
      })
      return res.json({ message: "All tracking data deleted" })
  }
}
```

**Privacy Settings**:
```typescript
interface PrivacySettings {
  allowTracking: boolean
  allowPersonalization: boolean
  allowEmailNotifications: boolean
  allowPushNotifications: boolean
  dataRetentionDays: number // default: 365
  shareAnonymizedData: boolean // for ML training
}
```

This daily feedback and learning loop creates a powerful system that continuously improves recommendations based on user behavior while maintaining transparency and user control over their data.