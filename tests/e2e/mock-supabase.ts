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

// «Сьогодні» в тестах екранів — завжди той самий день: годинник браузера зафіксовано (setClock),
// тож результат не залежить від того, коли тести запускають.
export const DAY = '2026-12-16'

// Поставити годинник браузера на `time` дня `date` (місцевий час). Можна викликати знову посеред
// тесту — сторінка побачить новий час.
export async function setClock(page: Page, time = '12:00', date = DAY) {
  await page.clock.setFixedTime(new Date(`${date}T${time}:00`))
}

// Клітинка дня `date` у календарі відкритої шторки: кнопка, у якій є число дня окремим текстом.
export function dayCell(page: Page, date = DAY): Locator {
  const day = String(Number(date.slice(8)))
  return openCurtain(page).getByRole('button').filter({ has: page.getByText(day, { exact: true }) }).first()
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

// Вхід дійсний до 2100 року — за будь-якого зафіксованого годинника.
function authSession(user: object) {
  return {
    access_token: 'test-access-token',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(new Date('2100-01-01T00:00:00Z').getTime() / 1000),
    refresh_token: 'test-refresh-token',
    user,
  }
}

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })

export interface MockOptions {
  signedIn?: boolean
  packs?: PackRow[]
  shared?: PackRow | null
  time?: string // HH:MM дня DAY; за замовчуванням 12:00
  currency?: string | null // валюта з профілю; null — людина її не вибирала
}

// Ставить відповіді за замовчуванням. Повертає `fail`, щоб окремий тест міг зламати один запит:
// пізніше зареєстрований маршрут Playwright перевіряє першим.
export async function mockSupabase(
  page: Page,
  { signedIn = false, packs = [], shared = null, time = '12:00', currency = 'EUR' }: MockOptions = {},
) {
  const requests: { method: string; url: string; body: string | null }[] = []
  await setClock(page, time)
  const user = { ...USER, user_metadata: currency ? { currency } : {} }
  // Свій список календарів: створення (POST), зміна (PATCH) і видалення (DELETE) календаря видно в
  // наступному завантаженні, як у справжній базі. Сам масив тесту не змінюється.
  let list = packs.map((p) => ({ ...p }))
  let created = 0

  if (signedIn) {
    const key = `sb-${new URL(MOCK_SUPABASE_URL).hostname.split('.')[0]}-auth-token`
    await page.addInitScript(
      ([k, v]) => window.localStorage.setItem(k, v),
      [key, JSON.stringify(authSession(user))] as const,
    )
  }

  await page.route(`${MOCK_SUPABASE_URL}/**`, async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const method = req.method()
    requests.push({ method, url: req.url(), body: req.postData() })
    const path = url.pathname

    if (method === 'OPTIONS') return route.fulfill({ status: 204 })

    if (path === '/auth/v1/user') return json(route, 200, user)
    if (path === '/auth/v1/token') return json(route, 200, authSession(user))
    if (path === '/auth/v1/logout') return route.fulfill({ status: 204 })
    if (path === '/auth/v1/signup') return json(route, 200, { ...USER, identities: [{ id: '1' }] })
    if (path === '/auth/v1/recover') return json(route, 200, {})

    if (path === '/rest/v1/packs' && method === 'GET') return json(route, 200, list)
    if (path === '/rest/v1/packs' && method === 'POST') {
      const { name, total, paid_on } = JSON.parse(req.postData() ?? '{}')
      const id = `pack-new-${++created}`
      list = [...list, { id, name, total, paid_on, share_token: null, sessions: [] }]
      return json(route, 201, { id })
    }
    if (path === '/rest/v1/packs') {
      const id = url.searchParams.get('id')?.replace(/^eq\./, '')
      if (method === 'PATCH') list = list.map((p) => (p.id === id ? { ...p, ...JSON.parse(req.postData() ?? '{}') } : p))
      if (method === 'DELETE') list = list.filter((p) => p.id !== id)
      return route.fulfill({ status: 204 })
    }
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
        requests.push({ method: req.method(), url: req.url(), body: req.postData() })
        return json(route, status, body)
      }
      return route.fallback()
    })
  }

  return { requests, fail }
}
