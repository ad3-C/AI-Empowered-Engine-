import { PrismaClient } from '@prisma/client';

const globalForDatabase = globalThis as unknown as {
  database: PrismaClient | undefined;
};

export const database = globalForDatabase.database ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  globalForDatabase.database = database;
}

export default database;
