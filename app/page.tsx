import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Utensils, Calendar, ShoppingBag, Boxes, Zap, Shield, Clock, Sparkles } from 'lucide-react'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🥗</span>
            <span className="font-bold text-xl text-slate-900">DietAI</span>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" asChild>
              <Link href="/signin">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-2">
            🎉 Now in Beta - Free to use
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 tracking-tight">
            AI-Powered Diet & Recipe Assistant
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Get personalized meal recommendations, smart shopping lists, and AI-generated recipes tailored to your dietary needs.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            <Button size="lg" className="text-lg px-8" asChild>
              <Link href="/signup">
                Get Started Free
                <Sparkles size={18} className="ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8" asChild>
              <Link href="/signin">Sign In</Link>
            </Button>
          </div>

          <div className="pt-8 text-sm text-slate-500">
            No credit card required • Setup in 1 minute
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-24 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
                <Utensils className="text-purple-600" size={24} />
              </div>
              <CardTitle className="text-lg">AI Recipes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Generate delicious recipes from your ingredients with personalized nutrition info.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-2">
                <Calendar className="text-blue-600" size={24} />
              </div>
              <CardTitle className="text-lg">Daily Check-ins</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Track progress, weight, and adherence with AI-powered insights.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-2">
                <ShoppingBag className="text-green-600" size={24} />
              </div>
              <CardTitle className="text-lg">Smart Lists</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Auto-generated shopping lists optimized for your budget.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center mb-2">
                <Boxes className="text-cyan-600" size={24} />
              </div>
              <CardTitle className="text-lg">Fridge Inventory</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Track ingredients and get alerts before they expire.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Benefits Section */}
        <div className="mt-24 space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Why DietAI?</h2>
            <p className="text-slate-600">Everything you need to succeed on your health journey</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex gap-4 p-4 bg-white rounded-lg border">
              <Zap className="text-yellow-500 shrink-0" size={28} />
              <div>
                <h3 className="font-semibold mb-1">Lightning Fast</h3>
                <p className="text-sm text-slate-600">Get recipes and recommendations in seconds</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-white rounded-lg border">
              <Shield className="text-blue-500 shrink-0" size={28} />
              <div>
                <h3 className="font-semibold mb-1">Privacy First</h3>
                <p className="text-sm text-slate-600">Your data stays yours. No selling, no sharing</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-white rounded-lg border">
              <Clock className="text-green-500 shrink-0" size={28} />
              <div>
                <h3 className="font-semibold mb-1">Always Available</h3>
                <p className="text-sm text-slate-600">99.9% uptime with modern infrastructure</p>
              </div>
            </div>
          </div>
        </div>

        {/* Cost Optimization */}
        <div className="mt-24 bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">💰 Cost Optimized Architecture</h2>
          <p className="text-slate-300 mb-6 max-w-2xl mx-auto">
            Built with a modern stack that costs a fraction of traditional solutions
          </p>
          <div className="grid md:grid-cols-4 gap-4 text-sm">
            <div className="bg-white/10 rounded-lg p-3">
              <div className="font-bold text-green-400">$0</div>
              <div className="text-xs text-slate-300">Frontend</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="font-bold text-green-400">$0</div>
              <div className="text-xs text-slate-300">API</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="font-bold text-yellow-400">$0-25</div>
              <div className="text-xs text-slate-300">Database</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="font-bold text-yellow-400">$10-50</div>
              <div className="text-xs text-slate-300">AI API</div>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-6">
            vs $390-690/month for traditional setups
          </p>
        </div>

        {/* Quick Start */}
        <div className="mt-24 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">🚀 Quick Start</h2>
          <p className="text-slate-600 mb-6">Get up and running in under a minute</p>

          <div className="max-w-2xl mx-auto text-left">
            <div className="bg-slate-900 text-slate-100 rounded-xl p-6 font-mono text-sm space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-green-400">$</span>
                <span>npm install</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-400">$</span>
                <span>cp .env.local.example .env.local</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-400">$</span>
                <span>docker-compose up -d</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-400">$</span>
                <span>npm run dev</span>
              </div>
              <div className="text-slate-400 mt-2"># Open http://localhost:3000</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-24 pt-12 border-t text-center text-slate-600">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-xl">🥗</span>
            <span className="font-bold text-lg">DietAI</span>
          </div>
          <p className="text-sm mb-2">Built with Next.js, TypeScript, Tailwind CSS, and Prisma</p>
          <p className="text-xs text-slate-500">
            Open source • Cost-optimized • Privacy-focused
          </p>
        </footer>
      </div>
    </main>
  )
}
