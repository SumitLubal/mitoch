'use client'

import { useState } from 'react'
import { AppShell } from '@/components/app-shell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Sparkles, Search, Plus, Star, Clock, Flame } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

interface Recipe {
  id: string
  name: string
  description: string
  ingredients: string[]
  instructions: string[]
  prepTime: number
  cookTime: number
  calories: number
  macros: { protein: number; carbs: number; fat: number }
  imageUrl?: string
}

export default function RecipesPage() {
  const [activeTab, setActiveTab] = useState<'browse' | 'generate'>('browse')
  const [loading, setLoading] = useState(false)
  const [generatedRecipe, setGeneratedRecipe] = useState<Recipe | null>(null)
  const [ingredients, setIngredients] = useState('')
  const [error, setError] = useState('')

  // Sample recipes
  const sampleRecipes: Recipe[] = [
    {
      id: '1',
      name: 'Mediterranean Chickpea Bowl',
      description: 'Healthy and filling bowl with chickpeas, vegetables, and tahini dressing',
      ingredients: ['chickpeas', 'cucumber', 'tomato', 'olive oil', 'lemon'],
      instructions: ['Drain and rinse chickpeas', 'Chop vegetables', 'Mix in bowl', 'Add dressing'],
      prepTime: 10,
      cookTime: 0,
      calories: 350,
      macros: { protein: 15, carbs: 45, fat: 12 },
    },
    {
      id: '2',
      name: 'Thai Green Curry',
      description: 'Aromatic coconut curry with vegetables and fragrant herbs',
      ingredients: ['coconut milk', 'green curry paste', 'bell pepper', 'bamboo shoots', 'basil'],
      instructions: ['Heat coconut milk', 'Add curry paste', 'Add vegetables and simmer', 'Finish with basil'],
      prepTime: 15,
      cookTime: 20,
      calories: 420,
      macros: { protein: 8, carbs: 35, fat: 28 },
    },
  ]

  const handleGenerateRecipe = async () => {
    if (!ingredients.trim()) {
      setError('Please enter at least one ingredient')
      return
    }

    setLoading(true)
    setError('')

    // Simulate API call
    setTimeout(() => {
      const mockRecipe: Recipe = {
        id: 'generated-' + Date.now(),
        name: 'AI-Generated Recipe',
        description: `Delicious recipe made with ${ingredients}`,
        ingredients: ingredients.split(',').map(i => i.trim()).filter(i => i),
        instructions: [
          'Prepare all ingredients',
          'Follow cooking steps',
          'Season to taste',
          'Serve and enjoy'
        ],
        prepTime: 15,
        cookTime: 25,
        calories: Math.floor(Math.random() * 300) + 300,
        macros: {
          protein: Math.floor(Math.random() * 20) + 10,
          carbs: Math.floor(Math.random() * 40) + 30,
          fat: Math.floor(Math.random() * 20) + 10,
        },
      }
      setGeneratedRecipe(mockRecipe)
      setLoading(false)
    }, 2000)
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Recipes</h1>
            <p className="text-gray-600">Browse recipes or generate new ones with AI</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
          <Button
            variant={activeTab === 'browse' ? 'default' : 'ghost'}
            className={`flex-1 ${activeTab === 'browse' ? '' : 'text-gray-600'}`}
            onClick={() => setActiveTab('browse')}
          >
            <Search size={16} className="mr-2" />
            Browse
          </Button>
          <Button
            variant={activeTab === 'generate' ? 'default' : 'ghost'}
            className={`flex-1 ${activeTab === 'generate' ? '' : 'text-gray-600'}`}
            onClick={() => setActiveTab('generate')}
          >
            <Sparkles size={16} className="mr-2" />
            AI Generate
          </Button>
        </div>

        {/* Browse Tab */}
        {activeTab === 'browse' && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {sampleRecipes.map((recipe) => (
                <Card key={recipe.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between">
                      <span>{recipe.name}</span>
                      <Star className="text-yellow-500 cursor-pointer hover:fill-yellow-500" size={20} />
                    </CardTitle>
                    <p className="text-sm text-gray-600">{recipe.description}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-2 text-sm text-gray-700 mb-3">
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        <span>{recipe.prepTime + recipe.cookTime}m</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Flame size={14} />
                        <span>{recipe.calories} cal</span>
                      </div>
                      <div className="text-right">
                        {recipe.macros.protein}g P
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">
                      <strong>Ingredients:</strong> {recipe.ingredients.join(', ')}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Generate Tab */}
        {activeTab === 'generate' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles size={20} className="text-purple-600" />
                  AI Recipe Generator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ingredients">Available Ingredients</Label>
                  <Textarea
                    id="ingredients"
                    placeholder="Enter ingredients separated by commas (e.g., chicken, rice, broccoli, tomatoes)"
                    value={ingredients}
                    onChange={(e) => setIngredients(e.target.value)}
                    className="min-h-[100px]"
                  />
                  <p className="text-xs text-gray-500">
                    Tip: Be specific for better results (e.g., "boneless chicken breast" instead of "chicken")
                  </p>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button
                  onClick={handleGenerateRecipe}
                  disabled={loading || !ingredients.trim()}
                  className="w-full"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Generating...
                    </div>
                  ) : (
                    <>
                      <Sparkles size={16} className="mr-2" />
                      Generate Recipe
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Generated Recipe */}
            {generatedRecipe && (
              <Card className="border-purple-200 bg-purple-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-purple-900">
                    <Sparkles size={20} className="text-purple-600" />
                    {generatedRecipe.name}
                  </CardTitle>
                  <p className="text-sm text-purple-800">{generatedRecipe.description}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-4 gap-2 text-sm">
                    <div className="bg-white rounded p-2 text-center">
                      <div className="font-bold">{generatedRecipe.prepTime + generatedRecipe.cookTime}m</div>
                      <div className="text-xs text-gray-600">Total Time</div>
                    </div>
                    <div className="bg-white rounded p-2 text-center">
                      <div className="font-bold">{generatedRecipe.calories}</div>
                      <div className="text-xs text-gray-600">Calories</div>
                    </div>
                    <div className="bg-white rounded p-2 text-center">
                      <div className="font-bold">{generatedRecipe.macros.protein}g</div>
                      <div className="text-xs text-gray-600">Protein</div>
                    </div>
                    <div className="bg-white rounded p-2 text-center">
                      <div className="font-bold">{generatedRecipe.macros.carbs}g</div>
                      <div className="text-xs text-gray-600">Carbs</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Ingredients</h4>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {generatedRecipe.ingredients.map((ing, i) => (
                        <li key={i}>{ing}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Instructions</h4>
                    <ol className="list-decimal list-inside text-sm space-y-1">
                      {generatedRecipe.instructions.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex gap-2">
                    <Button className="flex-1" variant="default">
                      <Plus size={16} className="mr-2" />
                      Add to Favorites
                    </Button>
                    <Button className="flex-1" variant="outline">
                      Save Recipe
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </AppShell>
  )
}
