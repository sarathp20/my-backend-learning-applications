// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client'

// Singleton pattern — one instance shared across the whole app
// Without this, in development hot-reload creates too many connections
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'], // logs every SQL query in dev — great for learning
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}