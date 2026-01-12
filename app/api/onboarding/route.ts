import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized - Missing or invalid token' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7) // Remove "Bearer " prefix

    // Note: In a real app, verify the JWT token here
    // For this demo, we'll trust the userId from the body
    const body = await request.json()
    const { userId, ...profileData } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Create or update user profile
    const profile = await prisma.userProfile.upsert({
      where: { userId },
      update: {
        age: profileData.age ? parseInt(profileData.age) : undefined,
        currentWeight: profileData.currentWeight ? parseFloat(profileData.currentWeight) : undefined,
        targetWeight: profileData.targetWeight ? parseFloat(profileData.targetWeight) : undefined,
        height: profileData.height ? parseFloat(profileData.height) : undefined,
        gender: profileData.gender,
        cuisinePreferences: profileData.cuisinePreferences || [],
        dietaryRestrictions: profileData.dietaryRestrictions || [],
        allergies: profileData.allergies || [],
        cookingSkillLevel: profileData.cookingSkillLevel,
        maxCookingTime: profileData.maxCookingTime ? parseInt(profileData.maxCookingTime) : undefined,
        preferredMealTypes: profileData.preferredMealTypes || [],
        calorieTarget: profileData.calorieTarget ? parseInt(profileData.calorieTarget) : undefined,
        weightGoal: profileData.weightGoal,
      },
      create: {
        userId,
        age: profileData.age ? parseInt(profileData.age) : undefined,
        currentWeight: profileData.currentWeight ? parseFloat(profileData.currentWeight) : undefined,
        targetWeight: profileData.targetWeight ? parseFloat(profileData.targetWeight) : undefined,
        height: profileData.height ? parseFloat(profileData.height) : undefined,
        gender: profileData.gender,
        cuisinePreferences: profileData.cuisinePreferences || [],
        dietaryRestrictions: profileData.dietaryRestrictions || [],
        allergies: profileData.allergies || [],
        cookingSkillLevel: profileData.cookingSkillLevel,
        maxCookingTime: profileData.maxCookingTime ? parseInt(profileData.maxCookingTime) : undefined,
        preferredMealTypes: profileData.preferredMealTypes || [],
        calorieTarget: profileData.calorieTarget ? parseInt(profileData.calorieTarget) : undefined,
        weightGoal: profileData.weightGoal,
      },
    })

    return NextResponse.json(
      {
        message: 'Profile saved successfully',
        profile,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Onboarding error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
