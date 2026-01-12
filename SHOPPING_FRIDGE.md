# Shopping List & Fridge-to-Recipe Features

## Overview

This document details the smart shopping list generation system and the AI-powered fridge-to-recipe feature that helps users cook with what they have.

## 1. Smart Shopping List System

### 1.1 Shopping List Generation Flow

```
┌─────────────────────────────────────────────────────────────┐
│              User Selects Recipes for Week                  │
│  • Daily recommendations (auto-select)                      │
│  • Manual selection from recipe library                     │
│  • Adjust serving sizes                                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Ingredient Aggregation                         │
│  • Combine ingredients from all recipes                     │
│  • Convert to common units                                  │
│  • Aggregate quantities                                     │
│  • Deduplicate items                                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Fridge Inventory Check                         │
│  • Compare with user's fridge items                         │
│  • Subtract existing quantities                             │
│  • Generate "need to buy" list                              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Smart Categorization                           │
│  • Group by store sections (produce, dairy, etc.)           │
│  • Sort by optimal shopping route                           │
│  • Add estimated costs                                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Optimization & Suggestions                     │
│  • Budget optimization (cheaper alternatives)               │
│  • Bulk buying recommendations                              │
│  • Seasonal alternatives                                    │
│  • Waste reduction tips                                     │
└────────────────────┬────────────────────────────────────────┘
```

### 1.2 Ingredient Aggregation Engine

```typescript
// lib/shopping/aggregator.ts
interface Ingredient {
  name: string
  amount: number
  unit: string
  category: string
  storeSection: string
}

interface RecipeIngredient {
  name: string
  amount: number
  unit: string
}

export function aggregateIngredients(recipes: Recipe[]): Ingredient[] {
  const aggregated = new Map<string, Ingredient>()

  for (const recipe of recipes) {
    for (const ing of recipe.ingredients) {
      const key = normalizeIngredientName(ing.name)

      if (aggregated.has(key)) {
        const existing = aggregated.get(key)
        const convertedAmount = convertUnits(ing.amount, ing.unit, existing.unit)
        existing.amount += convertedAmount
      } else {
        const category = categorizeIngredient(ing.name)
        const storeSection = getStoreSection(ing.name)

        aggregated.set(key, {
          name: ing.name,
          amount: ing.amount,
          unit: ing.unit,
          category,
          storeSection
        })
      }
    }
  }

  return Array.from(aggregated.values())
}

function normalizeIngredientName(name: string): string {
  const synonyms = {
    'tomatoes': 'tomato',
    'garlic cloves': 'garlic',
    'chicken breast': 'chicken',
    'olive oil': 'oil'
  }

  const lower = name.toLowerCase().trim()
  return synonyms[lower] || lower
}

function convertUnits(amount: number, fromUnit: string, toUnit: string): number {
  const conversions = {
    'g': { 'kg': 0.001, 'lb': 0.00220462, 'oz': 0.035274 },
    'kg': { 'g': 1000, 'lb': 2.20462, 'oz': 35.274 },
    'ml': { 'l': 0.001, 'cup': 0.00422675, 'tbsp': 0.067628 },
    'cup': { 'ml': 236.588, 'tbsp': 16, 'tsp': 48 },
    'tbsp': { 'ml': 14.7868, 'cup': 0.0625, 'tsp': 3 },
    'tsp': { 'ml': 4.92892, 'cup': 0.0208333, 'tbsp': 0.333333 }
  }

  if (fromUnit === toUnit) return amount

  const conversion = conversions[fromUnit]?.[toUnit]
  if (!conversion) {
    // Can't convert, return as-is
    return amount
  }

  return amount * conversion
}

function categorizeIngredient(name: string): string {
  const categories = {
    'protein': ['chicken', 'beef', 'fish', 'tofu', 'eggs', 'beans'],
    'vegetable': ['tomato', 'onion', 'garlic', 'spinach', 'broccoli', 'carrot'],
    'fruit': ['apple', 'banana', 'orange', 'lemon', 'lime'],
    'grain': ['rice', 'pasta', 'bread', 'quinoa', 'oats'],
    'dairy': ['milk', 'cheese', 'yogurt', 'butter', 'cream'],
    'pantry': ['oil', 'salt', 'pepper', 'flour', 'sugar', 'spices'],
    'frozen': ['frozen peas', 'ice cream']
  }

  const lower = name.toLowerCase()
  for (const [category, items] of Object.entries(categories)) {
    if (items.some(item => lower.includes(item))) {
      return category
    }
  }

  return 'other'
}

function getStoreSection(name: string): string {
  const sections = {
    'produce': ['tomato', 'onion', 'garlic', 'spinach', 'broccoli', 'carrot', 'apple', 'banana', 'lemon'],
    'meat': ['chicken', 'beef', 'fish', 'pork'],
    'dairy': ['milk', 'cheese', 'yogurt', 'butter', 'cream', 'eggs'],
    'bakery': ['bread', 'tortillas'],
    'pantry': ['rice', 'pasta', 'oil', 'salt', 'pepper', 'flour', 'sugar', 'beans'],
    'frozen': ['frozen', 'ice cream'],
    'spices': ['cumin', 'paprika', 'coriander', 'turmeric']
  }

  const lower = name.toLowerCase()
  for (const [section, items] of Object.entries(sections)) {
    if (items.some(item => lower.includes(item))) {
      return section
    }
  }

  return 'other'
}
```

### 1.3 Fridge Integration & Deduplication

```typescript
// lib/shopping/fridge-deduplication.ts
export function subtractFridgeItems(
  shoppingList: Ingredient[],
  fridgeItems: FridgeItem[]
): { finalList: Ingredient[]; skipped: Ingredient[] } {
  const skipped: Ingredient[] = []
  const finalList: Ingredient[] = []

  for (const item of shoppingList) {
    const fridgeMatch = fridgeItems.find(f =>
      normalizeIngredientName(f.ingredientName) === normalizeIngredientName(item.name)
    )

    if (fridgeMatch) {
      // Convert fridge quantity to shopping list unit
      const fridgeAmountInShoppingUnit = convertUnits(
        parseQuantity(fridgeMatch.quantity).amount,
        parseQuantity(fridgeMatch.quantity).unit,
        item.unit
      )

      if (fridgeAmountInShoppingUnit >= item.amount) {
        // User has enough, skip
        skipped.push(item)
        continue
      } else {
        // User has some, reduce amount
        const remaining = item.amount - fridgeAmountInShoppingUnit
        finalList.push({
          ...item,
          amount: remaining,
          note: `You have ${fridgeMatch.quantity} - need ${remaining.toFixed(1)} ${item.unit}`
        })
      }
    } else {
      finalList.push(item)
    }
  }

  return { finalList, skipped }
}

function parseQuantity(quantityString: string): { amount: number; unit: string } {
  // Parse "500g", "2 cups", "1 kg"
  const match = quantityString.match(/^([\d.]+)\s*(\w+)$/)
  if (match) {
    return {
      amount: parseFloat(match[1]),
      unit: match[2].toLowerCase()
    }
  }
  return { amount: 0, unit: '' }
}
```

### 1.4 Budget Optimization

```typescript
// lib/shopping/budget-optimizer.ts
interface ShoppingItem extends Ingredient {
  estimatedCost: number
  alternatives?: Alternative[]
}

interface Alternative {
  name: string
  estimatedCost: number
  reason: string
  equivalence: string // "1:1 substitute"
}

export function optimizeForBudget(
  items: ShoppingItem[],
  budget: number
): { optimized: ShoppingItem[]; totalCost: number; savings: number } {
  let totalCost = items.reduce((sum, item) => sum + item.estimatedCost, 0)

  if (totalCost <= budget) {
    return { optimized: items, totalCost, savings: 0 }
  }

  const optimized = [...items]
  const savings = totalCost - budget

  // Find expensive items
  const expensiveItems = optimized
    .map((item, index) => ({ item, index, cost: item.estimatedCost }))
    .sort((a, b) => b.cost - a.cost)

  let remainingSavings = savings

  for (const { item, index } of expensiveItems) {
    if (remainingSavings <= 0) break

    const alternatives = getBudgetAlternatives(item)

    if (alternatives.length > 0) {
      const bestAlt = alternatives[0] // Already sorted by cost

      const savingsFromAlt = item.estimatedCost - bestAlt.estimatedCost

      if (savingsFromAlt > 0) {
        optimized[index] = {
          ...item,
          name: bestAlt.name,
          estimatedCost: bestAlt.estimatedCost,
          note: `Substituted: ${bestAlt.reason}`,
          alternatives: alternatives
        }

        remainingSavings -= savingsFromAlt
      }
    }
  }

  const newTotal = optimized.reduce((sum, item) => sum + item.estimatedCost, 0)

  return {
    optimized,
    totalCost: newTotal,
    savings: totalCost - newTotal
  }
}

function getBudgetAlternatives(item: Ingredient): Alternative[] {
  const alternatives: Alternative[] = []

  const altMap: Record<string, Alternative[]> = {
    'chicken': [
      { name: 'chicken thighs', estimatedCost: 4.50, reason: 'Cheaper per kg', equivalence: '1:1' },
      { name: 'turkey', estimatedCost: 5.00, reason: 'Leaner option', equivalence: '1:1' },
      { name: 'tofu', estimatedCost: 2.50, reason: 'Plant-based, budget-friendly', equivalence: '1:1' }
    ],
    'beef': [
      { name: 'ground turkey', estimatedCost: 6.00, reason: 'Leaner & cheaper', equivalence: '1:1' },
      { name: 'lentils', estimatedCost: 1.50, reason: 'High protein, budget-friendly', equivalence: '1 cup = 200g beef' }
    ],
    'fresh berries': [
      { name: 'frozen berries', estimatedCost: 2.50, reason: 'Cheaper, same nutrition', equivalence: '1:1' },
      { name: 'apples', estimatedCost: 1.80, reason: 'Seasonal fruit', equivalence: '1:1' }
    ],
    'olive oil': [
      { name: 'vegetable oil', estimatedCost: 1.20, reason: 'Budget cooking oil', equivalence: '1:1' },
      { name: 'canola oil', estimatedCost: 1.00, reason: 'Cheapest option', equivalence: '1:1' }
    ],
    'parmesan cheese': [
      { name: 'nutritional yeast', estimatedCost: 3.00, reason: 'Vegan alternative', equivalence: '1:1' },
      { name: 'cheddar', estimatedCost: 2.50, reason: 'More affordable cheese', equivalence: '1:1' }
    ]
  }

  const key = item.name.toLowerCase()
  return altMap[key] || []
}
```

### 1.5 Bulk Buying & Waste Reduction

```typescript
// lib/shopping/optimization.ts
export function generateBulkRecommendations(items: Ingredient[]): BulkRecommendation[] {
  const bulkRecs: BulkRecommendation[] = []

  const pantryItems = items.filter(i => i.category === 'pantry')
  const perishables = items.filter(i => ['produce', 'dairy'].includes(i.category))

  // Bulk recommendations for pantry items
  for (const item of pantryItems) {
    if (item.amount >= 200) { // Large quantity
      bulkRecs.push({
        item: item.name,
        currentAmount: item.amount,
        bulkAmount: 500,
        bulkUnit: item.unit,
        savings: calculateBulkSavings(item, 500),
        reason: 'Buy in bulk for long shelf life'
      })
    }
  }

  // Waste reduction for perishables
  for (const item of perishables) {
    if (item.amount > 500) { // Too much for one week
      bulkRecs.push({
        item: item.name,
        currentAmount: item.amount,
        recommendedAmount: 300,
        reason: 'Reduce quantity to prevent waste',
        wasteWarning: true
      })
    }
  }

  return bulkRecs
}

function calculateBulkSavings(item: Ingredient, bulkAmount: number): number {
  // Estimate: bulk is 20% cheaper per unit
  const unitPrice = item.estimatedCost / item.amount
  const bulkUnitPrice = unitPrice * 0.8
  const savings = (item.amount * unitPrice) - (bulkAmount * bulkUnitPrice)
  return Math.max(0, savings)
}

export function generateWasteReductionTips(ingredients: Ingredient[]): string[] {
  const tips: string[] = []

  const perishables = ingredients.filter(i => ['produce', 'dairy'].includes(i.category))

  // Check for duplicate perishables
  const produceCounts = perishables.reduce((acc, item) => {
    acc[item.name] = (acc[item.name] || 0) + item.amount
    return acc
  }, {} as Record<string, number>)

  for (const [name, amount] of Object.entries(produceCounts)) {
    if (amount > 600) {
      tips.push(`You're buying a lot of ${name}. Consider using it in multiple recipes or freezing portions.`)
    }
  }

  // Seasonal suggestions
  const seasonal = {
    summer: ['tomato', 'zucchini', 'corn', 'berries'],
    winter: ['squash', 'root vegetables', 'citrus', 'apples']
  }

  const currentSeason = getCurrentSeason()
  const outOfSeason = perishables.filter(i => !seasonal[currentSeason].includes(i.name))

  if (outOfSeason.length > 0) {
    tips.push(`${outOfSeason.map(i => i.name).join(', ')} may be expensive or low quality out of season. Consider alternatives.`)
  }

  return tips
}
```

### 1.6 Shopping List UI Components

```typescript
// components/shopping/ShoppingList.tsx
export function ShoppingList({ recipes, weekStartDate }) {
  const [shoppingList, setShoppingList] = useState(null)
  const [budget, setBudget] = useState(100)
  const [optimization, setOptimization] = useState({})

  useEffect(() => {
    generateList()
  }, [recipes])

  async function generateList() {
    // 1. Aggregate ingredients
    const aggregated = aggregateIngredients(recipes)

    // 2. Get user's fridge
    const fridgeItems = await fetch('/api/fridge/items').then(r => r.json())

    // 3. Subtract fridge items
    const { finalList, skipped } = subtractFridgeItems(aggregated, fridgeItems)

    // 4. Add cost estimates
    const withCosts = await addCostEstimates(finalList)

    // 5. Optimize for budget
    const optimized = optimizeForBudget(withCosts, budget)

    // 6. Generate bulk recommendations
    const bulkRecs = generateBulkRecommendations(optimized.optimized)

    // 7. Generate waste tips
    const wasteTips = generateWasteReductionTips(optimized.optimized)

    setShoppingList({
      items: optimized.optimized,
      skipped: skipped,
      totalCost: optimized.totalCost,
      savings: optimized.savings,
      bulkRecs,
      wasteTips
    })
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow p-6 mb-4">
        <h2 className="text-2xl font-bold mb-4">Your Shopping List</h2>

        {/* Budget Control */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            Budget: ${budget}
          </label>
          <input
            type="range"
            min="20" max="200"
            value={budget}
            onChange={(e) => setBudget(parseInt(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Cost Summary */}
        <div className="flex justify-between items-center bg-blue-50 p-4 rounded mb-4">
          <div>
            <span className="text-2xl font-bold">
              ${shoppingList?.totalCost.toFixed(2)}
            </span>
            <span className="text-gray-600 ml-2">total</span>
          </div>
          {shoppingList?.savings > 0 && (
            <div className="text-green-600 font-medium">
              Saved ${shoppingList.savings.toFixed(2)}
            </div>
          )}
        </div>

        {/* Store Sections */}
        {shoppingList && (
          <div className="space-y-4">
            {['produce', 'meat', 'dairy', 'pantry', 'frozen', 'other'].map(section => {
              const items = shoppingList.items.filter(i => i.storeSection === section)
              if (items.length === 0) return null

              return (
                <div key={section} className="border rounded-lg overflow-hidden">
                  <div className="bg-gray-100 px-4 py-2 font-medium capitalize">
                    {section}
                  </div>
                  <div className="divide-y">
                    {items.map((item, idx) => (
                      <div key={idx} className="px-4 py-3 flex justify-between items-center">
                        <div>
                          <div className="font-medium">
                            {item.amount.toFixed(1)} {item.unit} {item.name}
                          </div>
                          {item.note && (
                            <div className="text-sm text-gray-600">{item.note}</div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            ${item.estimatedCost.toFixed(2)}
                          </div>
                          {item.note && (
                            <div className="text-xs text-gray-500">
                              {item.storeSection}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Bulk Recommendations */}
        {shoppingList?.bulkRecs?.length > 0 && (
          <div className="mt-6 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
            <h3 className="font-bold mb-2">💡 Smart Suggestions</h3>
            <ul className="space-y-2">
              {shoppingList.bulkRecs.map((rec, idx) => (
                <li key={idx} className="text-sm">
                  {rec.reason}: Consider buying {rec.bulkAmount} {rec.bulkUnit} of {rec.item}
                  {rec.savings && ` (save $${rec.savings.toFixed(2)})`}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Waste Reduction Tips */}
        {shoppingList?.wasteTips?.length > 0 && (
          <div className="mt-4 bg-green-50 p-4 rounded-lg border border-green-200">
            <h3 className="font-bold mb-2">🌱 Waste Reduction</h3>
            <ul className="space-y-2 text-sm">
              {shoppingList.wasteTips.map((tip, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="mr-2">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-6">
          <Button onClick={() => exportList('pdf')}>
            Export PDF
          </Button>
          <Button onClick={() => exportList('text')}>
            Copy to Clipboard
          </Button>
          <Button onClick={() => exportList('app')}>
            Save to App
          </Button>
        </div>
      </div>
    </div>
  )
}
```

## 2. Fridge-to-Recipe AI

### 2.1 Image Recognition Pipeline

```
┌─────────────────────────────────────────────────────────────┐
│              User Uploads Fridge Photo                      │
│  • Mobile camera or gallery upload                         │
│  • Multiple images supported                                │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Image Preprocessing                            │
│  • Resize & normalize                                       │
│  • Remove background noise                                  │
│  • Split into individual items if needed                    │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Object Detection (AI Model)                    │
│  • Detect ingredients in image                              │
│  • Bounding boxes + labels                                  │
│  • Confidence scores                                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Ingredient Recognition                         │
│  • Map to ingredient database                               │
│  • Standardize names                                        │
│  • Estimate quantities (optional)                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Recipe Matching Engine                         │
│  • Find recipes using available ingredients                 │
│  • Rank by ingredient overlap                               │
│  • Identify missing ingredients (1-2 max)                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Recipe Generation (if needed)                  │
│  • Create custom recipe from ingredients                    │
│  • Generate instructions                                    │
│  • Calculate nutrition                                      │
└────────────────────┬────────────────────────────────────────┘
```

### 2.2 Image Recognition Implementation

```typescript
// lib/fridge/image-recognition.ts
interface DetectedIngredient {
  name: string
  confidence: number
  boundingBox?: {
    x: number
    y: number
    width: number
    height: number
  }
  estimatedQuantity?: string
}

export async function detectIngredientsFromImage(
  imageFile: File
): Promise<DetectedIngredient[]> {
  // Option 1: Google Cloud Vision API
  if (process.env.GOOGLE_VISION_API_KEY) {
    return await detectWithGoogleVision(imageFile)
  }

  // Option 2: AWS Rekognition
  if (process.env.AWS_ACCESS_KEY_ID) {
    return await detectWithAWSRekognition(imageFile)
  }

  // Option 3: Self-hosted model (TensorFlow.js)
  return await detectWithLocalModel(imageFile)
}

async function detectWithGoogleVision(imageFile: File): Promise<DetectedIngredient[]> {
  const formData = new FormData()
  formData.append('image', imageFile)

  const response = await fetch(
    `https://vision.googleapis.com/v1/images:annotate?key=${process.env.GOOGLE_VISION_API_KEY}`,
    {
      method: 'POST',
      body: JSON.stringify({
        requests: [
          {
            image: { content: await imageFile.arrayBuffer().then(b => Buffer.from(b).toString('base64')) },
            features: [
              { type: 'OBJECT_LOCALIZATION', maxResults: 10 },
              { type: 'LABEL_DETECTION', maxResults: 10 }
            ]
          }
        ]
      })
    }
  )

  const data = await response.json()
  const objects = data.responses[0].localizedObjectAnnotations || []
  const labels = data.responses[0].labelAnnotations || []

  // Combine object detection with label detection
  const ingredients: DetectedIngredient[] = []

  for (const obj of objects) {
    const mapped = mapToIngredient(obj.name, obj.score)
    if (mapped) {
      ingredients.push({
        name: mapped,
        confidence: obj.score,
        boundingBox: obj.boundingPoly.normalizedVertices
      })
    }
  }

  // Add labels for items not caught by object detection
  for (const label of labels) {
    if (label.score > 0.8) {
      const mapped = mapToIngredient(label.description, label.score)
      if (mapped && !ingredients.find(i => i.name === mapped)) {
        ingredients.push({
          name: mapped,
          confidence: label.score
        })
      }
    }
  }

  return ingredients
}

async function detectWithLocalModel(imageFile: File): Promise<DetectedIngredient[]> {
  // Load TensorFlow.js model
  const tf = await import('@tensorflow/tfjs')
  const model = await tf.loadLayersModel('/models/ingredient-detector/model.json')

  // Preprocess image
  const image = await loadImage(imageFile)
  const tensor = tf.browser.fromPixels(image)
    .resizeNearestNeighbor([224, 224])
    .toFloat()
    .expandDims(0)

  // Predict
  const predictions = await model.predict(tensor) as tf.Tensor

  // Process predictions
  const results = await predictions.array()
  const ingredients = results[0].map((confidence: number, index: number) => {
    if (confidence > 0.7) {
      const name = INGREDIENT_CLASSES[index]
      return { name, confidence }
    }
    return null
  }).filter(Boolean)

  return ingredients
}

function mapToIngredient(detectedName: string, confidence: number): string | null {
  const mapping: Record<string, string[]> = {
    'tomato': ['tomato', 'cherry tomato', 'tomatoes'],
    'onion': ['onion', 'red onion', 'white onion', 'shallot'],
    'garlic': ['garlic', 'garlic clove', 'garlic bulb'],
    'chicken': ['chicken', 'chicken breast', 'chicken thigh', 'chicken leg'],
    'beef': ['beef', 'steak', 'ground beef'],
    'fish': ['fish', 'salmon', 'tuna', 'cod'],
    'rice': ['rice', 'white rice', 'brown rice'],
    'pasta': ['pasta', 'spaghetti', 'penne', 'noodles'],
    'bread': ['bread', 'baguette', 'loaf'],
    'cheese': ['cheese', 'cheddar', 'mozzarella', 'parmesan'],
    'milk': ['milk', 'dairy milk'],
    'egg': ['egg', 'eggs'],
    'apple': ['apple', 'red apple', 'green apple'],
    'banana': ['banana', 'bananas'],
    'spinach': ['spinach', 'baby spinach'],
    'broccoli': ['broccoli', 'broccoli florets']
  }

  const lower = detectedName.toLowerCase()

  for (const [standard, variants] of Object.entries(mapping)) {
    if (variants.some(v => lower.includes(v))) {
      return standard
    }
  }

  return null
}
```

### 2.3 Recipe Matching Engine

```typescript
// lib/fridge/recipe-matcher.ts
interface RecipeMatch {
  recipe: Recipe
  matchScore: number
  missingIngredients: string[]
  missingCount: number
  availableCount: number
  totalIngredients: number
}

export async function findRecipesFromFridge(
  fridgeIngredients: string[],
  userProfile: UserProfile
): Promise<RecipeMatch[]> {
  // Get all recipes
  const allRecipes = await prisma.recipe.findMany({
    where: {
      difficulty: { in: ['simple', 'medium'] },
      // Filter by user preferences
      cuisineType: { in: userProfile.cuisinePreferences },
      NOT: {
        ingredients: {
          path: '$[*].name',
          array_contains: userProfile.allergies
        }
      }
    }
  })

  const matches: RecipeMatch[] = []

  for (const recipe of allRecipes) {
    const recipeIngredients = recipe.ingredients.map((i: any) => i.name.toLowerCase())

    const available = recipeIngredients.filter(ing =>
      fridgeIngredients.some(fridgeIng => fridgeIng.toLowerCase().includes(ing))
    )

    const missing = recipeIngredients.filter(ing => !available.includes(ing))

    // Calculate match score
    const matchScore = calculateMatchScore(available.length, missing.length, recipeIngredients.length)

    // Only include recipes with good match (at least 60% ingredients)
    if (matchScore >= 0.6) {
      matches.push({
        recipe,
        matchScore,
        missingIngredients: missing,
        missingCount: missing.length,
        availableCount: available.length,
        totalIngredients: recipeIngredients.length
      })
    }
  }

  // Sort by match score
  matches.sort((a, b) => b.matchScore - a.matchScore)

  return matches.slice(0, 10) // Top 10 matches
}

function calculateMatchScore(available: number, missing: number, total: number): number {
  const baseScore = available / total

  // Bonus for fewer missing ingredients
  const missingPenalty = missing === 0 ? 1.0 : missing === 1 ? 0.9 : missing === 2 ? 0.7 : 0.5

  return baseScore * missingPenalty
}

export async function generateRecipeFromFridge(
  fridgeIngredients: string[],
  userProfile: UserProfile,
  missingIngredients: string[]
): Promise<Recipe> {
  // Use LLM to generate recipe
  const prompt = `
    Create a healthy recipe using these ingredients:
    Available: ${fridgeIngredients.join(', ')}
    Missing (can add 1-2): ${missingIngredients.join(', ')}

    User Profile:
    - Cuisine: ${userProfile.cuisinePreferences.join(', ')}
    - Cooking skill: ${userProfile.cookingSkillLevel}
    - Max time: ${userProfile.maxCookingTime} minutes
    - Dietary: ${userProfile.dietaryRestrictions.join(', ')}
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

  const llmResponse = await callLLM(prompt)
  const recipeData = JSON.parse(llmResponse)

  // Save generated recipe
  const recipe = await prisma.recipe.create({
    data: {
      ...recipeData,
      isAIGenerated: true,
      source: 'fridge-ai',
      contentVector: await generateEmbedding(recipeData),
      ingredientVector: await generateIngredientEmbedding(recipeData.ingredients)
    }
  })

  return recipe
}
```

### 2.4 Fridge UI Components

```typescript
// components/fridge/FridgeScanner.tsx
export function FridgeScanner() {
  const [images, setImages] = useState<File[]>([])
  const [detected, setDetected] = useState<DetectedIngredient[]>([])
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<RecipeMatch[]>([])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setImages(files)

    setLoading(true)
    try {
      // Detect ingredients from all images
      const allDetected: DetectedIngredient[] = []
      for (const file of files) {
        const ingredients = await detectIngredientsFromImage(file)
        allDetected.push(...ingredients)
      }

      // Deduplicate
      const unique = Array.from(new Map(
        allDetected.map(i => [i.name, i])
      ).values())

      setDetected(unique)

      // Find matching recipes
      const fridgeIngredients = unique.map(i => i.name)
      const matches = await findRecipesFromFridge(fridgeIngredients, userProfile)
      setSuggestions(matches)

    } catch (error) {
      console.error('Detection failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToFridge = async () => {
    await fetch('/api/fridge/items', {
      method: 'POST',
      body: JSON.stringify({
        items: detected.map(d => ({
          ingredientName: d.name,
          quantity: d.estimatedQuantity || '1 item',
          confidence: d.confidence
        }))
      })
    })
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Scan Your Fridge</h2>

        {/* Image Upload */}
        <div className="mb-6">
          <label className="block w-full border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <div className="text-gray-600">
              <Camera className="mx-auto h-12 w-12 mb-2" />
              <p>Tap to upload photos of your fridge</p>
              <p className="text-sm text-gray-500 mt-1">Upload multiple photos for better results</p>
            </div>
          </label>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="ml-3">Analyzing images...</span>
          </div>
        )}

        {/* Detected Ingredients */}
        {detected.length > 0 && (
          <div className="mb-6">
            <h3 className="font-bold mb-3">Detected Ingredients</h3>
            <div className="flex flex-wrap gap-2">
              {detected.map((ing, idx) => (
                <span
                  key={idx}
                  className={`px-3 py-1 rounded-full text-sm ${
                    ing.confidence > 0.8 ? 'bg-green-100 text-green-800' :
                    ing.confidence > 0.6 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-600'
                  }`}
                >
                  {ing.name}
                  {ing.confidence < 0.6 && ' ?'}
                </span>
              ))}
            </div>
            <Button onClick={addToFridge} className="mt-3">
              Add to Fridge Inventory
            </Button>
          </div>
        )}

        {/* Recipe Suggestions */}
        {suggestions.length > 0 && (
          <div>
            <h3 className="font-bold mb-3">Recipes You Can Make</h3>
            <div className="space-y-3">
              {suggestions.slice(0, 3).map((match, idx) => (
                <div key={idx} className="border rounded-lg p-4 hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold">{match.recipe.name}</h4>
                      <p className="text-sm text-gray-600">{match.recipe.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">
                        {Math.round(match.matchScore * 100)}%
                      </div>
                      <div className="text-xs text-gray-500">match</div>
                    </div>
                  </div>

                  <div className="text-sm text-gray-600 mb-2">
                    ✅ {match.availableCount}/{match.totalIngredients} ingredients
                    {match.missingCount > 0 && (
                      <span className="text-orange-600">
                        {' '}• Missing: {match.missingIngredients.join(', ')}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => router.push(`/recipes/${match.recipe.id}`)}
                    >
                      View Recipe
                    </Button>
                    {match.missingCount <= 2 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => generateShoppingListForRecipe(match.recipe)}
                      >
                        Get Shopping List
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Generate Custom Recipe Option */}
            {suggestions.some(s => s.missingCount <= 2) && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-bold mb-2">✨ AI Recipe Generator</h4>
                <p className="text-sm mb-3">
                  We can create a custom recipe using your ingredients plus 1-2 missing items.
                </p>
                <Button
                  onClick={async () => {
                    const missing = suggestions[0].missingIngredients.slice(0, 2)
                    const recipe = await generateRecipeFromFridge(
                      detected.map(d => d.name),
                      userProfile,
                      missing
                    )
                    router.push(`/recipes/generated/${recipe.id}`)
                  }}
                >
                  Generate Custom Recipe
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
```

### 2.5 Manual Fridge Management

```typescript
// components/fridge/FridgeInventory.tsx
export function FridgeInventory() {
  const [items, setItems] = useState<FridgeItem[]>([])
  const [newItem, setNewItem] = useState({ name: '', quantity: '', expiry: '' })

  useEffect(() => {
    loadFridgeItems()
  }, [])

  async function loadFridgeItems() {
    const response = await fetch('/api/fridge/items')
    const data = await response.json()
    setItems(data)
  }

  async function addItem() {
    if (!newItem.name) return

    await fetch('/api/fridge/items', {
      method: 'POST',
      body: JSON.stringify([newItem])
    })

    setNewItem({ name: '', quantity: '', expiry: '' })
    loadFridgeItems()
  }

  async function removeItem(id: string) {
    await fetch(`/api/fridge/items/${id}`, { method: 'DELETE' })
    loadFridgeItems()
  }

  async function findRecipes() {
    const ingredients = items.map(i => i.ingredientName)
    const matches = await findRecipesFromFridge(ingredients, userProfile)
    // Show suggestions...
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">My Fridge</h2>
          <Button onClick={findRecipes}>
            Find Recipes
          </Button>
        </div>

        {/* Add Item */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-6 p-4 bg-gray-50 rounded">
          <input
            placeholder="Ingredient name"
            value={newItem.name}
            onChange={(e) => setNewItem({...newItem, name: e.target.value})}
            className="p-2 border rounded"
          />
          <input
            placeholder="Quantity (e.g., 500g)"
            value={newItem.quantity}
            onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
            className="p-2 border rounded"
          />
          <input
            placeholder="Expiry date"
            type="date"
            value={newItem.expiry}
            onChange={(e) => setNewItem({...newItem, expiry: e.target.value})}
            className="p-2 border rounded"
          />
          <Button onClick={addItem}>Add</Button>
        </div>

        {/* Fridge Items */}
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between items-center p-3 border rounded">
              <div>
                <span className="font-medium">{item.ingredientName}</span>
                {item.quantity && (
                  <span className="text-gray-600 ml-2">({item.quantity})</span>
                )}
                {item.expiryDate && (
                  <span className={`text-xs ml-2 ${
                    new Date(item.expiryDate) < new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
                      ? 'text-red-600' : 'text-gray-500'
                  }`}>
                    Expires: {new Date(item.expiryDate).toLocaleDateString()}
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeItem(item.id)}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>

        {/* Expiry Alerts */}
        {items.some(i => {
          if (!i.expiryDate) return false
          const expiry = new Date(i.expiryDate)
          const soon = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
          return expiry < soon
        }) && (
          <div className="mt-4 p-3 bg-red-50 rounded border border-red-200">
            <h4 className="font-bold text-red-800 mb-2">⚠️ Use Soon</h4>
            <ul className="text-sm text-red-700">
              {items
                .filter(i => {
                  if (!i.expiryDate) return false
                  const expiry = new Date(i.expiryDate)
                  const soon = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
                  return expiry < soon
                })
                .map(i => (
                  <li key={i.id}>• {i.ingredientName} expires {new Date(i.expiryDate).toLocaleDateString()}</li>
                ))
              }
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
```

### 2.6 API Endpoints

```typescript
// pages/api/fridge/scan.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]'
import { detectIngredientsFromImage } from '@/lib/fridge/image-recognition'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })

  if (req.method === 'POST') {
    try {
      // Handle multipart form data
      const formData = req.body
      const images = formData.images // Array of image files

      const allDetected: any[] = []

      for (const image of images) {
        const ingredients = await detectIngredientsFromImage(image)
        allDetected.push(...ingredients)
      }

      // Deduplicate and save
      const unique = Array.from(new Map(
        allDetected.map(i => [i.name, i])
      ).values())

      // Save to database
      const fridgeItems = await Promise.all(
        unique.map(ing => prisma.fridgeItem.create({
          data: {
            userId: session.user.id,
            ingredientName: ing.name,
            quantity: ing.estimatedQuantity || '1 item',
            confidence: ing.confidence,
            detectedAt: new Date()
          }
        }))
      )

      res.json({ detected: unique, saved: fridgeItems })
    } catch (error) {
      res.status(500).json({ error: 'Image processing failed' })
    }
  } else {
    res.setHeader('Allow', ['POST'])
    res.status(405).json({ error: 'Method not allowed' })
  }
}

// pages/api/fridge/items.ts
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })

  if (req.method === 'GET') {
    const items = await prisma.fridgeItem.findMany({
      where: { userId: session.user.id },
      orderBy: { detectedAt: 'desc' }
    })
    res.json(items)
  }

  if (req.method === 'POST') {
    const items = req.body.items || [req.body]

    const created = await Promise.all(
      items.map((item: any) => prisma.fridgeItem.create({
        data: {
          userId: session.user.id,
          ingredientName: item.name || item.ingredientName,
          quantity: item.quantity,
          expiryDate: item.expiry ? new Date(item.expiry) : null,
          imageUrl: item.imageUrl
        }
      }))
    )

    res.json(created)
  }
}

// pages/api/fridge/items/[id].ts
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })

  const { id } = req.query

  if (req.method === 'DELETE') {
    await prisma.fridgeItem.deleteMany({
      where: { id: id as string, userId: session.user.id }
    })
    res.json({ success: true })
  }
}

// pages/api/recipes/from-fridge.ts
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Unauthorized' })

  if (req.method === 'POST') {
    const { ingredients, generateCustom } = req.body

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { profile: true }
    })

    if (generateCustom) {
      // Generate custom recipe
      const recipe = await generateRecipeFromFridge(
        ingredients,
        user.profile,
        req.body.missingIngredients || []
      )
      res.json({ recipe, generated: true })
    } else {
      // Find existing matches
      const matches = await findRecipesFromFridge(ingredients, user.profile)
      res.json({ matches, generated: false })
    }
  }
}
```

This comprehensive shopping list and fridge-to-recipe system provides users with smart, personalized recommendations while minimizing waste and optimizing costs.