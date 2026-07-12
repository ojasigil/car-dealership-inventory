import { PrismaClient } from '@prisma/client';

/**
 * Singleton Prisma client instance.
 * Reusing a single instance prevents connection pool exhaustion.
 * In test environments, DATABASE_URL is overridden to point to a separate test DB.
 */
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

