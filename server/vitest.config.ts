import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    // Each test file starts its own in-memory MongoDB.
    testTimeout: 30_000,
    hookTimeout: 180_000,
  },
})
