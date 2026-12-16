import { defineConfig, devices } from '@playwright/test'

// Тести екранів. Окремий dev-сервер на 3101 з вигаданою адресою Supabase:
// усі запити до неї перехоплює tests/e2e/mock-supabase.ts, тож справжня база не задіяна.
export const MOCK_SUPABASE_URL = 'http://127.0.0.1:54321'
const PORT = 3101

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, hasTouch: true } },
  ],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    env: {
      VITE_SUPABASE_URL: MOCK_SUPABASE_URL,
      VITE_SUPABASE_PUBLISHABLE_KEY: 'test-publishable-key',
    },
  },
})
