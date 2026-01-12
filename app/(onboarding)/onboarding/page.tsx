'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { CheckCircle2, ArrowRight, ArrowLeft, AlertTriangle } from 'lucide-react'

type Step = 1 | 2 | 3 | 4 | 5

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    // Step 1: Basic Info
    age: '',
    currentWeight: '',
    targetWeight: '',
    height: '',
    gender: '',

    // Step 2: Dietary Preferences
    cuisinePreferences: [] as string[],
    dietaryRestrictions: [] as string[],
    allergies: [] as string[],

    // Step 3: Cooking Preferences
    cookingSkillLevel: '',
    maxCookingTime: '',
    preferredMealTypes: [] as string[],

    // Step 4: Health Goals
    calorieTarget: '',
    weightGoal: '',

    // Step 5: Review
    notes: '',
  })

  const updateFormData = (updates: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...updates }))
  }

  const toggleArrayValue = (key: keyof typeof formData, value: string) => {
    const current = formData[key] as string[]
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value]
    updateFormData({ [key]: updated })
  }

  const nextStep = () => {
    if (step < 5) setStep((step + 1) as Step)
  }

  const prevStep = () => {
    if (step > 1) setStep((step - 1) as Step)
  }

  const submitOnboarding = async () => {
    setLoading(true)
    try {
      const userStr = localStorage.getItem('user')
      if (!userStr) {
        alert('Please sign in first')
        router.push('/signin')
        return
      }

      const user = JSON.parse(userStr)

      const response = await fetch('/api/onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify({ ...formData, userId: user.id }),
      })

      if (response.ok) {
        router.push('/dashboard')
      } else {
        alert('Failed to save onboarding data')
      }
    } catch (error) {
      console.error(error)
      alert('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const stepNames = ['Basic Info', 'Preferences', 'Cooking', 'Goals', 'Review']

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Step {step} of 5</span>
              <span className="text-sm text-slate-600">{stepNames[step - 1]}</span>
            </div>
            <Progress value={(step / 5) * 100} className="h-2" />
          </CardContent>
        </Card>

        {/* Step Content */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {step === 1 && 'Basic Information'}
              {step === 2 && 'Dietary Preferences'}
              {step === 3 && 'Cooking Preferences'}
              {step === 4 && 'Health Goals'}
              {step === 5 && 'Review & Notes'}
            </CardTitle>
            <CardDescription>
              {step === 1 && 'Tell us about yourself'}
              {step === 2 && 'What do you like to eat?'}
              {step === 3 && 'How do you cook?'}
              {step === 4 && 'What are your goals?'}
              {step === 5 && 'Review your profile'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input
                    type="number"
                    value={formData.age}
                    onChange={(e) => updateFormData({ age: e.target.value })}
                    placeholder="25"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <select
                    value={formData.gender}
                    onChange={(e) => updateFormData({ gender: e.target.value })}
                    className="w-full h-10 px-3 py-2 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="">Select...</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Height (cm)</Label>
                  <Input
                    type="number"
                    value={formData.height}
                    onChange={(e) => updateFormData({ height: e.target.value })}
                    placeholder="170"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Current Weight (kg)</Label>
                  <Input
                    type="number"
                    value={formData.currentWeight}
                    onChange={(e) => updateFormData({ currentWeight: e.target.value })}
                    placeholder="70"
                  />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Target Weight (kg)</Label>
                  <Input
                    type="number"
                    value={formData.targetWeight}
                    onChange={(e) => updateFormData({ targetWeight: e.target.value })}
                    placeholder="65"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Dietary Preferences */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <Label className="mb-2 block">Cuisine Preferences</Label>
                  <div className="flex flex-wrap gap-2">
                    {['Italian', 'Mexican', 'Thai', 'Indian', 'Chinese', 'Mediterranean', 'Japanese', 'American'].map(cuisine => (
                      <Button
                        key={cuisine}
                        variant={formData.cuisinePreferences.includes(cuisine) ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleArrayValue('cuisinePreferences', cuisine)}
                      >
                        {cuisine}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">Dietary Restrictions</Label>
                  <div className="flex flex-wrap gap-2">
                    {['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Keto', 'Paleo', 'Low-Carb'].map(diet => (
                      <Button
                        key={diet}
                        variant={formData.dietaryRestrictions.includes(diet) ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleArrayValue('dietaryRestrictions', diet)}
                      >
                        {diet}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Allergies (comma separated)</Label>
                  <Input
                    type="text"
                    value={formData.allergies.join(', ')}
                    onChange={(e) => updateFormData({ allergies: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    placeholder="peanuts, shellfish, dairy"
                  />
                </div>
              </div>
            )}

            {/* Step 3: Cooking Preferences */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <Label className="mb-2 block">Cooking Skill Level</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {['beginner', 'intermediate', 'advanced'].map(level => (
                      <Button
                        key={level}
                        variant={formData.cookingSkillLevel === level ? 'default' : 'outline'}
                        onClick={() => updateFormData({ cookingSkillLevel: level })}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Max Cooking Time (minutes)</Label>
                  <Input
                    type="number"
                    value={formData.maxCookingTime}
                    onChange={(e) => updateFormData({ maxCookingTime: e.target.value })}
                    placeholder="30"
                  />
                </div>

                <div>
                  <Label className="mb-2 block">Preferred Meal Types</Label>
                  <div className="flex flex-wrap gap-2">
                    {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(meal => (
                      <Button
                        key={meal}
                        variant={formData.preferredMealTypes.includes(meal.toLowerCase()) ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleArrayValue('preferredMealTypes', meal.toLowerCase())}
                      >
                        {meal}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Health Goals */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <Label>Daily Calorie Target</Label>
                  <Input
                    type="number"
                    value={formData.calorieTarget}
                    onChange={(e) => updateFormData({ calorieTarget: e.target.value })}
                    placeholder="2000"
                  />
                </div>

                <div>
                  <Label className="mb-2 block">Weight Goal</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {['lose', 'maintain', 'gain'].map(goal => (
                      <Button
                        key={goal}
                        variant={formData.weightGoal === goal ? 'default' : 'outline'}
                        onClick={() => updateFormData({ weightGoal: goal })}
                      >
                        {goal.charAt(0).toUpperCase() + goal.slice(1)}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Review */}
            {step === 5 && (
              <div className="space-y-4">
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    Review your profile before completing setup
                  </AlertDescription>
                </Alert>

                <div className="bg-slate-50 rounded-lg p-4 space-y-2 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <span className="text-slate-600">Weight Goal:</span>
                    <span className="font-medium">{formData.weightGoal || 'Not set'}</span>

                    <span className="text-slate-600">Calories:</span>
                    <span className="font-medium">{formData.calorieTarget || 'Not set'}</span>

                    <span className="text-slate-600">Cuisines:</span>
                    <span className="font-medium">{formData.cuisinePreferences.join(', ') || 'None'}</span>

                    <span className="text-slate-600">Dietary:</span>
                    <span className="font-medium">{formData.dietaryRestrictions.join(', ') || 'None'}</span>

                    <span className="text-slate-600">Skill:</span>
                    <span className="font-medium">{formData.cookingSkillLevel || 'Not set'}</span>
                  </div>
                </div>

                <div>
                  <Label>Additional Notes (Optional)</Label>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => updateFormData({ notes: e.target.value })}
                    placeholder="Any other preferences or restrictions?"
                    className="min-h-[80px]"
                  />
                </div>

                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    You can always update these preferences later in your profile settings.
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between pt-4 border-t">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={step === 1}
              >
                <ArrowLeft size={16} className="mr-2" />
                Previous
              </Button>

              {step < 5 ? (
                <Button onClick={nextStep}>
                  Next
                  <ArrowRight size={16} className="ml-2" />
                </Button>
              ) : (
                <Button onClick={submitOnboarding} disabled={loading}>
                  {loading ? 'Saving...' : 'Complete Setup'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Skip Link */}
        {step === 1 && (
          <div className="text-center mt-4">
            <Button
              variant="ghost"
              onClick={() => router.push('/dashboard')}
              className="text-slate-600 hover:text-slate-900"
            >
              Skip for now (can set up later)
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
