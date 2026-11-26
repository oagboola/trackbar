import { execSync } from 'node:child_process';
import { assertTestDatabase, loadTestEnv } from './test-env.js';

// Runs once before all e2e tests.
export default function setup(): void {
  const env = loadTestEnv();
  assertTestDatabase(env.DATABASE_URL);

  // Bring the test database's schema up to date with the committed migrations.
  // `migrate deploy` only applies existing migrations; it never creates new ones or prompts.
  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
}
