'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/app-shell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Utensils, Calendar, ShoppingBag, Boxes, Target, Sparkles } from 'lucide-react'
import { AuthService } from '@/lib/auth'

interface User {
  id: string
  name: string
  email: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const currentUser = AuthService.getUser()
    if (!currentUser) {
      router.push('/signin')
      return
    }
    setUser(currentUser)
    setLoading(false)
  }, [router])

  const quickActions = [
    {
      name: 'Recipes',
      description: 'Browse & generate',
      icon: Utensils,
      href: '/dashboard/recipes',
      color: 'bg-purple-500',
    },
    {
      name: 'Daily Check-in',
      description: 'Track progress',
      icon: Calendar,
      href: '/dashboard/daily',
      color: 'bg-blue-500',
    },
    {
      name: 'Shopping List',
      description: 'Smart lists',
      icon: ShoppingBag,
      href: '/dashboard/shopping',
      color: 'bg-green-500',
    },
    {
      name: 'My Fridge',
      description: 'Inventory',
      icon: Boxes,
      href: '/dashboard/fridge',
      color: 'bg-cyan-500',
    },
  ]

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-8 text-white shadow-lg">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}! 🥗</h1>
          <p className="text-blue-100 text-lg">
            Ready to make healthier choices today? Let's optimize your nutrition.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Card
                key={action.name}
                className="hover:shadow-lg transition-all cursor-pointer group"
                onClick={() => router.push(action.href)}
              >
                <CardContent className="pt-6">
                  <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="text-white" size={24} />
                  </div>
                  <h3 className="font-bold text-lg mb-1">{action.name}</h3>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Getting Started Section */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target size={20} className="text-blue-600" />
                Your Goals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Set up your profile to get personalized recipe recommendations based on your dietary preferences, cooking skills, and health goals.
              </p>
              <Button
                variant="outline"
                onClick={() => router.push('/onboarding')}
              >
                Update Profile
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles size={20} className="text-purple-600" />
                AI Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Generate recipes from your ingredients, get daily insights, and create smart shopping lists optimized for your budget.
              </p>
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard/recipes/generate')}
              >
                Try AI Generator
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg mb-2">No activity yet</p>
              <p className="text-sm">Start by exploring recipes or completing a daily check-in!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
