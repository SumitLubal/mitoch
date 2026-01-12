'use client'

import { useState } from 'react'
import { AppShell } from '@/components/app-shell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Boxes, Plus, Trash2, AlertTriangle, Calendar, Zap } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface FridgeItem {
  id: string
  name: string
  quantity: string
  category: string
  expiryDate: string
}

export default function FridgePage() {
  const [items, setItems] = useState<FridgeItem[]>([
    { id: '1', name: 'Chicken breast', quantity: '500g', category: 'Protein', expiryDate: '2026-01-15' },
    { id: '2', name: 'Milk', quantity: '1L', category: 'Dairy', expiryDate: '2026-01-12' },
    { id: '3', name: 'Broccoli', quantity: '2 heads', category: 'Vegetables', expiryDate: '2026-01-14' },
    { id: '4', name: 'Eggs', quantity: '12', category: 'Dairy', expiryDate: '2026-01-20' },
  ])

  const [newItem, setNewItem] = useState({ name: '', quantity: '', category: '', expiryDate: '' })

  const addItem = () => {
    if (newItem.name.trim() && newItem.quantity.trim() && newItem.expiryDate.trim()) {
      setItems([...items, {
        id: Date.now().toString(),
        name: newItem.name,
        quantity: newItem.quantity,
        category: newItem.category || 'Other',
        expiryDate: newItem.expiryDate
      }])
      setNewItem({ name: '', quantity: '', category: '', expiryDate: '' })
    }
  }

  const deleteItem = (id: string) => {
    setItems(items.filter(item => item.id !== id))
  }

  const getDaysUntilExpiry = (expiryDate: string): number => {
    const today = new Date()
    const expiry = new Date(expiryDate)
    const diffTime = expiry.getTime() - today.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  const getExpiryStatus = (days: number): 'good' | 'warning' | 'expired' => {
    if (days < 0) return 'expired'
    if (days <= 2) return 'warning'
    return 'good'
  }

  const categories = ['Protein', 'Vegetables', 'Fruits', 'Dairy', 'Grains', 'Other']

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = []
    acc[item.category].push(item)
    return acc
  }, {} as Record<string, FridgeItem[]>)

  // Get expiring soon items
  const expiringSoon = items.filter(item => {
    const days = getDaysUntilExpiry(item.expiryDate)
    return days >= 0 && days <= 2
  })

  const expired = items.filter(item => getDaysUntilExpiry(item.expiryDate) < 0)

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Fridge</h1>
            <p className="text-gray-600">Track inventory and reduce food waste</p>
          </div>
        </div>

        {/* Alerts */}
        {expired.length > 0 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {expired.length} item(s) have expired! Please remove them.
            </AlertDescription>
          </Alert>
        )}

        {expiringSoon.length > 0 && !expired.length && (
          <Alert className="bg-orange-50 border-orange-200">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              {expiringSoon.length} item(s) expiring soon. Use them before they spoil!
            </AlertDescription>
          </Alert>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{items.length}</div>
                <div className="text-xs text-gray-600 mt-1">Total Items</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{expiringSoon.length}</div>
                <div className="text-xs text-gray-600 mt-1">Expiring Soon</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{expired.length}</div>
                <div className="text-xs text-gray-600 mt-1">Expired</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{items.length - expiringSoon.length - expired.length}</div>
                <div className="text-xs text-gray-600 mt-1">Good</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add Item Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus size={20} className="text-blue-600" />
              Add Item
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-5 gap-3">
              <div className="md:col-span-2">
                <Label htmlFor="name">Item Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Chicken breast"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  placeholder="e.g., 500g"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  className="w-full h-10 px-3 py-2 border border-slate-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-slate-950"
                >
                  <option value="">Select...</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="expiry">Expiry Date</Label>
                <Input
                  id="expiry"
                  type="date"
                  value={newItem.expiryDate}
                  onChange={(e) => setNewItem({ ...newItem, expiryDate: e.target.value })}
                />
              </div>
            </div>
            <Button onClick={addItem} className="mt-3 w-full md:w-auto">
              <Plus size={16} className="mr-2" />
              Add to Fridge
            </Button>
          </CardContent>
        </Card>

        {/* Fridge Inventory */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Boxes size={20} className="text-cyan-600" />
              Inventory
            </CardTitle>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>Your fridge is empty</p>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedItems).map(([category, categoryItems]) => (
                  <div key={category}>
                    <h3 className="font-semibold text-sm text-gray-600 mb-2 uppercase tracking-wide">
                      {category}
                    </h3>
                    <div className="space-y-2">
                      {categoryItems.map((item) => {
                        const days = getDaysUntilExpiry(item.expiryDate)
                        const status = getExpiryStatus(days)

                        return (
                          <div
                            key={item.id}
                            className={`p-3 rounded-lg border ${
                              status === 'expired'
                                ? 'bg-red-50 border-red-200'
                                : status === 'warning'
                                ? 'bg-orange-50 border-orange-200'
                                : 'bg-white border-gray-200'
                            } transition-all`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{item.name}</span>
                                  <span className="text-sm text-gray-500">({item.quantity})</span>
                                </div>
                                <div className="flex items-center gap-3 mt-1 text-xs">
                                  <span className="flex items-center gap-1 text-gray-600">
                                    <Calendar size={12} />
                                    {item.expiryDate}
                                  </span>
                                  <span className={`font-medium ${
                                    status === 'expired' ? 'text-red-600' :
                                    status === 'warning' ? 'text-orange-600' : 'text-green-600'
                                  }`}>
                                    {days < 0 ? `${Math.abs(days)} days expired` :
                                     days === 0 ? 'Expires today' :
                                     `Expires in ${days} day${days !== 1 ? 's' : ''}`}
                                  </span>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteItem(item.id)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recipe Suggestions */}
        {items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap size={20} className="text-purple-600" />
                Recipe Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-3">
                Based on your current inventory, here are some recipes you can make:
              </p>
              <div className="space-y-2">
                {items.slice(0, 3).map((item) => (
                  <div key={item.id} className="p-2 bg-purple-50 rounded text-sm">
                    <span className="font-medium">{item.name}</span> - Try making a {item.category.toLowerCase()} stir-fry or salad
                  </div>
                ))}
              </div>
              <Button variant="outline" className="mt-3 w-full" onClick={() => {
                // Navigate to recipe generation with ingredients
                alert('This would navigate to recipe generation with your fridge items!')
              }}>
                Generate Recipes from Fridge
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  )
}
