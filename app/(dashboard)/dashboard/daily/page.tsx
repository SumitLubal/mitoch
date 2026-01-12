'use client'

import { useState } from 'react'
import { AppShell } from '@/components/app-shell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Calendar, TrendingUp, Target, CheckCircle2, Activity } from 'lucide-react'
import { calculateProgress, getProgressColor } from '@/lib/utils'

interface DailyCheckin {
  date: string
  weight: number
  mood: string
  adherence: number
  notes: string
}

export default function DailyCheckinPage() {
  const [submitted, setSubmitted] = useState(false)
  const [checkinData, setCheckinData] = useState<DailyCheckin | null>(null)
  const [formData, setFormData] = useState({
    weight: '',
    mood: 'good',
    adherence: 80,
    notes: '',
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'adherence' ? parseInt(value) : value
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newCheckin: DailyCheckin = {
      date: new Date().toISOString().split('T')[0],
      weight: parseFloat(formData.weight),
      mood: formData.mood,
      adherence: formData.adherence,
      notes: formData.notes,
    }

    setCheckinData(newCheckin)
    setSubmitted(true)
  }

  const handleNewCheckin = () => {
    setSubmitted(false)
    setFormData({ weight: '', mood: 'good', adherence: 80, notes: '' })
  }

  // Mock historical data
  const history: DailyCheckin[] = [
    { date: '2026-01-10', weight: 75.2, mood: 'good', adherence: 85, notes: 'Good day' },
    { date: '2026-01-09', weight: 75.5, mood: 'okay', adherence: 70, notes: 'Busy day' },
    { date: '2026-01-08', weight: 75.8, mood: 'great', adherence: 95, notes: 'Excellent!' },
  ]

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Daily Check-in</h1>
            <p className="text-gray-600">Track your progress and stay accountable</p>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Current Weight</p>
                  <p className="text-2xl font-bold">{checkinData?.weight || 75.5} kg</p>
                </div>
                <TrendingUp size={24} className="text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Adherence</p>
                  <p className="text-2xl font-bold">{checkinData?.adherence || 80}%</p>
                </div>
                <Target size={24} className="text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Streak</p>
                  <p className="text-2xl font-bold">3 days</p>
                </div>
                <Activity size={24} className="text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Check-in Form */}
        {!submitted ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar size={20} className="text-blue-600" />
                Today's Check-in - {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Current Weight (kg)</Label>
                    <Input
                      id="weight"
                      name="weight"
                      type="number"
                      step="0.1"
                      placeholder="75.5"
                      value={formData.weight}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mood">How are you feeling?</Label>
                    <select
                      id="mood"
                      name="mood"
                      value={formData.mood}
                      onChange={handleInputChange}
                      className="w-full h-10 px-3 py-2 border border-slate-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-slate-950"
                    >
                      <option value="great">Great 😊</option>
                      <option value="good">Good 🙂</option>
                      <option value="okay">Okay 😐</option>
                      <option value="poor">Poor 😕</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adherence">Diet Adherence: {formData.adherence}%</Label>
                  <Input
                    id="adherence"
                    name="adherence"
                    type="range"
                    min="0"
                    max="100"
                    value={formData.adherence}
                    onChange={handleInputChange}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Input
                    id="notes"
                    name="notes"
                    placeholder="How was your day? Any challenges?"
                    value={formData.notes}
                    onChange={handleInputChange}
                  />
                </div>

                <Button type="submit" className="w-full">
                  <CheckCircle2 size={16} className="mr-2" />
                  Submit Check-in
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Check-in submitted successfully! Keep up the great work! 🎉
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle>Today's Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Weight:</span>
                    <span className="font-semibold">{checkinData?.weight} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Mood:</span>
                    <span className="font-semibold capitalize">{checkinData?.mood}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Adherence:</span>
                      <span className="font-semibold">{checkinData?.adherence}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getProgressColor(checkinData?.adherence || 0)}`}
                        style={{ width: `${checkinData?.adherence}%` }}
                      />
                    </div>
                  </div>
                  {checkinData?.notes && (
                    <div className="pt-2">
                      <span className="text-gray-600 block mb-1">Notes:</span>
                      <p className="text-sm bg-gray-50 p-2 rounded">{checkinData.notes}</p>
                    </div>
                  )}
                </div>

                <Button onClick={handleNewCheckin} variant="outline" className="w-full mt-4">
                  New Check-in
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* History */}
        <Card>
          <CardHeader>
            <CardTitle>Recent History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {history.map((entry, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-sm">{entry.date}</p>
                    <p className="text-xs text-gray-600">{entry.mood}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{entry.weight} kg</p>
                    <p className="text-xs text-gray-600">{entry.adherence}%</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
