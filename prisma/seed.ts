import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create a demo user
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@dietai.com' },
    update: {},
    create: {
      email: 'demo@dietai.com',
      name: 'Demo User',
      password: await bcrypt.hash('dietai123', 12),
    },
  })
  console.log('✓ Demo user created:', demoUser.email)

  // Create some sample recipes
  const sampleRecipes = [
    {
      name: 'Mediterranean Chickpea Bowl',
      description: 'Healthy and filling bowl with chickpeas, vegetables, and tahini dressing',
      ingredients: JSON.stringify([
        { name: 'chickpeas', amount: '400', unit: 'g', category: 'protein' },
        { name: 'cucumber', amount: '1', unit: 'whole', category: 'vegetable' },
        { name: 'tomato', amount: '2', unit: 'whole', category: 'vegetable' },
        { name: 'olive oil', amount: '2', unit: 'tbsp', category: 'pantry' },
        { name: 'lemon', amount: '1', unit: 'whole', category: 'fruit' },
      ]),
      instructions: JSON.stringify([
        'Drain and rinse chickpeas',
        'Chop cucumber and tomato',
        'Mix vegetables in a bowl',
        'Add chickpeas',
        'Drizzle with olive oil and lemon juice',
        'Season with salt and pepper',
      ]),
      prepTime: 10,
      cookTime: 0,
      difficulty: 'simple',
      cuisineType: 'Mediterranean',
      mealType: 'lunch',
      calories: 350,
      macros: JSON.stringify({ protein: 15, carbs: 45, fat: 12 }),
      imageUrl: '/images/chickpea-bowl.jpg',
      source: 'curated',
    },
    {
      name: 'Thai Green Curry',
      description: 'Aromatic coconut curry with vegetables and fragrant herbs',
      ingredients: JSON.stringify([
        { name: 'coconut milk', amount: '400', unit: 'ml', category: 'pantry' },
        { name: 'green curry paste', amount: '2', unit: 'tbsp', category: 'pantry' },
        { name: 'bell pepper', amount: '1', unit: 'whole', category: 'vegetable' },
        { name: 'bamboo shoots', amount: '100', unit: 'g', category: 'vegetable' },
        { name: 'basil', amount: '1', unit: 'handful', category: 'vegetable' },
      ]),
      instructions: JSON.stringify([
        'Heat coconut milk in a pan',
        'Add curry paste and stir well',
        'Add vegetables and simmer for 15 minutes',
        'Finish with fresh basil',
        'Serve with rice',
      ]),
      prepTime: 15,
      cookTime: 20,
      difficulty: 'medium',
      cuisineType: 'Thai',
      mealType: 'dinner',
      calories: 420,
      macros: JSON.stringify({ protein: 8, carbs: 35, fat: 28 }),
      imageUrl: '/images/thai-curry.jpg',
      source: 'curated',
    },
    {
      name: 'Greek Yogurt Parfait',
      description: 'Quick and nutritious breakfast with yogurt, granola, and berries',
      ingredients: JSON.stringify([
        { name: 'greek yogurt', amount: '200', unit: 'g', category: 'dairy' },
        { name: 'granola', amount: '50', unit: 'g', category: 'grain' },
        { name: 'mixed berries', amount: '100', unit: 'g', category: 'fruit' },
        { name: 'honey', amount: '1', unit: 'tbsp', category: 'pantry' },
      ]),
      instructions: JSON.stringify([
        'Layer yogurt in a glass',
        'Add granola layer',
        'Add berries',
        'Repeat layers',
        'Drizzle with honey',
      ]),
      prepTime: 5,
      cookTime: 0,
      difficulty: 'simple',
      cuisineType: 'Mediterranean',
      mealType: 'breakfast',
      calories: 280,
      macros: JSON.stringify({ protein: 18, carbs: 35, fat: 6 }),
      imageUrl: '/images/yogurt-parfait.jpg',
      source: 'curated',
    },
  ]

  for (const recipe of sampleRecipes) {
    await prisma.recipe.create({
      data: recipe,
    })
  }
  console.log('✓ Sample recipes created')

  console.log('🌱 Seeding complete!')
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
