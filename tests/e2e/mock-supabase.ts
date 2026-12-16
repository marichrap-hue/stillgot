import type { Locator, Page, Route } from '@playwright/test'
import { MOCK_SUPABASE_URL } from '../../playwright.config'

// Підставні відповіді Supabase для тестів екранів. Dev-сервер тестів ходить на вигадану адресу
// (playwright.config.ts), і кожен запит до неї перехоплюється тут: справжня база не задіяна.

export const USER = {
  id: '00000000-0000-4000-8000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'test@example.com',
  email_confirmed_at: '2026-01-01T00:00:00Z',
  app_metadata: { provider: 'email' },
  user_metadata: { currency: 'EUR' },
  created_at: '2026-01-01T00:00:00Z',
}

export interface SessionRow {
  id: string
  date: string // YYYY-MM-DD
  status: 'done' | 'planned'
  start_time: string | null
  end_time: string | null
}

export interface PackRow {
  id: string
  name: string
  total: number
  paid_on: string | null
  share_token: string | null
  sessions: SessionRow[]
}

// Відкрита шторка. Закриті теж є на сторінці, але неактивні (inert); смужка з назвою — aria-hidden.
export function openCurtain(page: Page): Locator {
  return page.locator('section > div:not([inert]):not([aria-hidden])')
}

// Клітинка сьогоднішнього дня в календарі відкритої шторки: кнопка, у якій є число дня окремим текстом.
export function todayCell(page: Page): Locator {
  const day = String(Number(today().slice(8)))
  return openCurtain(page).getByRole('button').filter({ has: page.getByText(day, { exact: true }) }).first()
}

// Сьогоднішня дата так, як її бачить браузер (той самий комп'ютер).
export function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function pack(name: string, total: number, sessions: Omit<SessionRow, 'id'>[] = []): PackRow {
  return {
    id: `pack-${name.toLowerCase()}`,
    name,
    total,
    paid_on: '2026-12-01',
    share_token: null,
    sessions: sessions.map((s, i) => ({ ...s, id: `${name.toLowerCase()}-session-${i}` })),
  }
}

function authSession() {
  const now = Math.floor(Date.now() / 1000)
  return {
    access_token: 'test-access-token',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: now + 3600,
    refresh_token: 'test-refresh-token',
    user: USER,
  }
}

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })

export interface MockOptions {
  signedIn?: boolean
  packs?: PackRow[]
  shared?: PackRow | null
}

// Ставить відповіді за замовчуванням. Повертає `fail`, щоб окремий тест міг зламати один запит:
// пізніше зареєстрований маршрут Playwright перевіряє першим.
export async function mockSupabase(page: Page, { signedIn = false, packs = [], shared = null }: MockOptions = {}) {
  const requests: { method: string; url: string }[] = []

  if (signedIn) {
    const key = `sb-${new URL(MOCK_SUPABASE_URL).hostname.split('.')[0]}-auth-token`
    await page.addInitScript(
      ([k, v]) => window.localStorage.setItem(k, v),
      [key, JSON.stringify(authSession())] as const,
    )
  }

  await page.route(`${MOCK_SUPABASE_URL}/**`, async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const method = req.method()
    requests.push({ method, url: req.url() })
    const path = url.pathname

    if (method === 'OPTIONS') return route.fulfill({ status: 204 })

    if (path === '/auth/v1/user') return json(route, 200, USER)
    if (path === '/auth/v1/token') return json(route, 200, authSession())
    if (path === '/auth/v1/logout') return route.fulfill({ status: 204 })
    if (path === '/auth/v1/signup') return json(route, 200, { ...USER, identities: [{ id: '1' }] })
    if (path === '/auth/v1/recover') return json(route, 200, {})

    if (path === '/rest/v1/packs' && method === 'GET') return json(route, 200, packs)
    if (path === '/rest/v1/packs' && method === 'POST') return json(route, 201, { id: 'pack-new' })
    if (path === '/rest/v1/packs') return route.fulfill({ status: 204 })
    if (path === '/rest/v1/sessions') return route.fulfill({ status: method === 'POST' ? 201 : 204 })
    if (path === '/rest/v1/rpc/get_shared_pack') return json(route, 200, shared)
    if (path === '/rest/v1/rpc/delete_my_account') return route.fulfill({ status: 204 })

    return json(route, 404, { message: `Not mocked: ${method} ${path}` })
  })

  // Зламати запити, шлях яких містить `pathPart` (і, якщо дано, лише цей метод).
  const fail = async (pathPart: string, status: number, body: unknown, onlyMethod?: string) => {
    await page.route(`${MOCK_SUPABASE_URL}/**`, async (route) => {
      const req = route.request()
      const path = new URL(req.url()).pathname
      if (req.method() !== 'OPTIONS' && path.includes(pathPart) && (!onlyMethod || req.method() === onlyMethod)) {
        requests.push({ method: req.method(), url: req.url() })
        return json(route, status, body)
      }
      return route.fallback()
    })
  }

  return { requests, fail }
}
