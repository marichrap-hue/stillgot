import { defineConfig } from 'vitest/config'

// Юніт-тести: логіка, тексти, назви. Екрани перевіряє Playwright (tests/e2e).
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
})
