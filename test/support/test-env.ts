import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

/** Variables from .env.test, for the e2e test run. */
export function loadTestEnv(): Record<string, string> {
  const vars = parseEnv(readFileSync('.env.test', 'utf8'));
  return Object.fromEntries(
    Object.entries(vars).filter((entry): entry is [string, string] => entry[1] !== undefined),
  );
}

/**
 * Throws unless the URL points at a database whose name ends in `_test`.
 * Tests may delete data, so they must never be able to reach the dev or a real database.
 */
export function assertTestDatabase(databaseUrl: string | undefined): void {
  const name = databaseUrl ? new URL(databaseUrl).pathname.slice(1) : '';
  if (!name.endsWith('_test')) {
    throw new Error(
      `Refusing to run e2e tests against database "${name || '(none)'}": its name must end in _test.`,
    );
  }
}
