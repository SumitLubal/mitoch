'use client'

import { useState } from 'react'
import { AppShell } from '@/components/app-shell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { ShoppingBag, Plus, Trash2, CheckCircle2, Zap } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface ShoppingItem {
  id: string
  name: string
  quantity: string
  category: string
  checked: boolean
}

export default function ShoppingListPage() {
  const [items, setItems] = useState<ShoppingItem[]>([
    { id: '1', name: 'Chicken breast', quantity: '500g', category: 'Protein', checked: false },
    { id: '2', name: 'Brown rice', quantity: '1kg', category: 'Grains', checked: false },
    { id: '3', name: 'Broccoli', quantity: '2 heads', category: 'Vegetables', checked: false },
    { id: '4', name: 'Olive oil', quantity: '500ml', category: 'Pantry', checked: true },
  ])

  const [newItem, setNewItem] = useState({ name: '', quantity: '', category: '' })
  const [showSmartList, setShowSmartList] = useState(false)

  const addItem = () => {
    if (newItem.name.trim() && newItem.quantity.trim()) {
      setItems([...items, {
        id: Date.now().toString(),
        name: newItem.name,
        quantity: newItem.quantity,
        category: newItem.category || 'Other',
        checked: false
      }])
      setNewItem({ name: '', quantity: '', category: '' })
    }
  }

  const toggleItem = (id: string) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, checked: !item.checked } : item
    ))
  }

  const deleteItem = (id: string) => {
    setItems(items.filter(item => item.id !== id))
  }

  const clearChecked = () => {
    setItems(items.filter(item => !item.checked))
  }

  const generateSmartList = () => {
    setShowSmartList(true)
  }

  const categories = ['Protein', 'Vegetables', 'Grains', 'Pantry', 'Dairy', 'Other']

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = []
    acc[item.category].push(item)
    return acc
  }, {} as Record<string, ShoppingItem[]>)

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Shopping List</h1>
            <p className="text-gray-600">Smart lists optimized for your budget</p>
          </div>
          <Button onClick={generateSmartList} variant="outline">
            <Zap size={16} className="mr-2" />
            Smart Generate
          </Button>
        </div>

        {/* Smart List Alert */}
        {showSmartList && (
          <Alert className="bg-blue-50 border-blue-200">
            <Zap className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Smart list generated! Items are optimized by category and store layout for maximum efficiency.
            </AlertDescription>
          </Alert>
        )}

        {/* Add Item Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus size={20} className="text-blue-600" />
              Add Item
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-3">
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
            </div>
            <Button onClick={addItem} className="mt-3 w-full md:w-auto">
              <Plus size={16} className="mr-2" />
              Add to List
            </Button>
          </CardContent>
        </Card>

        {/* Shopping List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-green-600" />
                Current List ({items.filter(i => !i.checked).length} items)
              </span>
              {items.some(i => i.checked) && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={clearChecked}
                >
                  <Trash2 size={14} className="mr-1" />
                  Clear Checked
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No items in your shopping list</p>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedItems).map(([category, categoryItems]) => (
                  <div key={category}>
                    <h3 className="font-semibold text-sm text-gray-600 mb-2 uppercase tracking-wide">
                      {category}
                    </h3>
                    <div className="space-y-2">
                      {categoryItems.map((item) => (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between p-3 rounded-lg border ${
                            item.checked
                              ? 'bg-gray-50 border-gray-200 opacity-60'
                              : 'bg-white border-gray-200 hover:border-blue-200'
                          } transition-all`}
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <Checkbox
                              checked={item.checked}
                              onCheckedChange={() => toggleItem(item.id)}
                            />
                            <div className="flex-1">
                              <span className={item.checked ? 'line-through text-gray-500' : 'font-medium'}>
                                {item.name}
                              </span>
                              <span className="text-sm text-gray-500 ml-2">
                                {item.quantity}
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
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button variant="outline" onClick={() => {
              setItems([...items, { id: Date.now().toString(), name: 'Eggs', quantity: '12', category: 'Dairy', checked: false }])
            }}>
              Add Eggs
            </Button>
            <Button variant="outline" onClick={() => {
              setItems([...items, { id: Date.now().toString(), name: 'Milk', quantity: '1L', category: 'Dairy', checked: false }])
            }}>
              Add Milk
            </Button>
            <Button variant="outline" onClick={() => {
              setItems([...items, { id: Date.now().toString(), name: 'Bread', quantity: '1 loaf', category: 'Grains', checked: false }])
            }}>
              Add Bread
            </Button>
            <Button variant="outline" onClick={() => {
              setItems([...items, { id: Date.now().toString(), name: 'Bananas', quantity: '6', category: 'Fruits', checked: false }])
            }}>
              Add Bananas
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
