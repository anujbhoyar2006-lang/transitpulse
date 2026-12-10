import 'dotenv/config';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? 'postgres://transitpulse:transitpulse@localhost:5432/transitpulse_test',
      JWT_ACCESS_SECRET: 'test-secret-test-secret-test-secret-123456',
      DEMO_DRIVER_PASSWORD: 'TestPass123!',
    },
    globalSetup: ['tests/globalSetup.ts'],
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
