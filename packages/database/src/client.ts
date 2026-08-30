import { PrismaClient } from '@prisma/client';

declare global {
  // eslint-disable-next-line no-var
  var __toastPrisma: PrismaClient | undefined;
}

const isProduction = process.env.NODE_ENV === 'production';

/**
 * The single Prisma client for the whole platform.
 *
 * Cached on globalThis outside production so a dev-server reload does not open
 * a new connection pool on every hot restart.
 */
export const prisma =
  global.__toastPrisma ??
  new PrismaClient({ log: isProduction ? ['error'] : ['warn', 'error'] });

if (!isProduction) global.__toastPrisma = prisma;
