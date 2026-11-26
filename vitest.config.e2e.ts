import { defineConfig } from 'vitest/config';
import { loadTestEnv } from './test/support/test-env.js';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Set before any test code runs. Because these are already set, the app's own
    // process.loadEnvFile() can't replace them with the dev values from .env.
    env: loadTestEnv(),
    globalSetup: ['./test/support/global-setup.ts'],
    // e2e files share one database, so run them one at a time.
    fileParallelism: false,
  },
});
