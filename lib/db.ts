import { PrismaClient } from '@prisma/client'

// Global prisma instance to prevent multiple connections in development
declare global {
  var prisma: PrismaClient | undefined
}

const prisma = global.prisma || new PrismaClient()

if (process.env.NODE_ENV === 'development') {
  global.prisma = prisma
}

export default prisma
