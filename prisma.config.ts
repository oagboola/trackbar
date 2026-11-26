import { defineConfig } from 'prisma/config';

// Prisma 7 no longer reads .env by itself. Node's built-in loader does it without a dependency.
try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on variables already set in the environment (e.g. in CI or on AWS).
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
