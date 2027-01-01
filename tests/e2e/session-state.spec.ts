import { expect, test, type Locator, type Page } from '@playwright/test'
import { DAY, dayCell, mockSupabase, openCurtain, pack, setClock, type SessionRow } from './mock-supabase'

// Spec «Sessions pass automatically»: заняття стає «Passed», щойно минуло (кінець, інакше початок,
// інакше кінець дня), за годинником пристрою. «Сьогодні» в тестах — DAY (16 грудня 2026).
// Збережений стан навмисно 'planned' там, де заняття вже минуло: інтерфейс має його не слухати.

const PAST = '2026-12-10'
const FUTURE = '2026-12-20'

const planned = (date: string, start: string | null = null, end: string | null = null): Omit<SessionRow, 'id'> => ({
  date,
  status: 'planned',
  start_time: start && `${start}:00`,
  end_time: end && `${end}:00`,
})

// Число лічильника (Passed / Planned / Not scheduled) у межах `scope`.
const counter = (scope: Locator, label: string) =>
  scope.locator('span.type-caption', { hasText: new RegExp(`^${label}$`) }).locator('xpath=following-sibling::span')

async function expectCounters(scope: Locator, passed: number, plannedCount: number, notScheduled: number) {
  await expect(counter(scope, 'Passed')).toHaveText(String(passed))
  await expect(counter(scope, 'Planned')).toHaveText(String(plannedCount))
  await expect(counter(scope, 'Not scheduled')).toHaveText(String(notScheduled))
}

// Пройдений день — текст Gray 700 (заливка залежить від шторки), запланований — заливка Gray 900.
const isPassedLook = (cell: Locator) => expect(cell).toHaveCSS('color', 'rgb(77, 77, 75)')
const isPlannedLook = (cell: Locator) => expect(cell).toHaveCSS('background-color', 'rgb(26, 26, 25)')

// Повернутися на відкриту сторінку: вкладка знову видима.
const comeBack = (page: Page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))

test.describe('single calendar', () => {
  test('sessions planned on a past day count as Passed; the day is grey and says «Passed»', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10, [planned(PAST, '18:00'), planned(PAST)])] })
    await page.goto('/')
    const cal = openCurtain(page)
    await expectCounters(cal, 2, 0, 8)
    const cell = dayCell(page, PAST)
    await isPassedLook(cell)
    await expect(cell).toContainText('18:00 Passed')
    await expect(cell).not.toContainText('Planned')
    await cell.click()
    await expect(page.getByRole('listitem').filter({ hasText: 'Planned' })).toHaveCount(0)
    await expect(page.getByRole('listitem').filter({ hasText: 'Passed' })).toHaveCount(2)
  })

  test('today «10:00–11:00»: Planned at 10:30, Passed at 11:00', async ({ page }) => {
    const yoga = pack('Yoga', 10, [planned(DAY, '10:00', '11:00')])
    await mockSupabase(page, { signedIn: true, packs: [yoga], time: '10:30' })
    await page.goto('/')
    await expectCounters(openCurtain(page), 0, 1, 9)
    await isPlannedLook(dayCell(page))
    await expect(dayCell(page)).toContainText('10:00 Planned')

    await page.goto('about:blank')
    await setClock(page, '11:00')
    await page.goto('/')
    await expectCounters(openCurtain(page), 1, 0, 9)
    await isPassedLook(dayCell(page))
    await expect(dayCell(page)).toContainText('10:00 Passed')
  })

  test('today with only a start «10:00» or only an end «–11:00»: Passed at 11:00', async ({ page }) => {
    const yoga = pack('Yoga', 10, [planned(DAY, '10:00'), planned(DAY, null, '11:00')])
    await mockSupabase(page, { signedIn: true, packs: [yoga], time: '11:00' })
    await page.goto('/')
    await expectCounters(openCurtain(page), 2, 0, 8)
  })

  test('today with only an end «–11:00»: still Planned at 10:59', async ({ page }) => {
    const yoga = pack('Yoga', 10, [planned(DAY, null, '11:00')])
    await mockSupabase(page, { signedIn: true, packs: [yoga], time: '10:59' })
    await page.goto('/')
    await expectCounters(openCurtain(page), 0, 1, 9)
  })

  test('today without a time stays Planned until midnight', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10, [planned(DAY)])], time: '23:59' })
    await page.goto('/')
    await expectCounters(openCurtain(page), 0, 1, 9)
    await isPlannedLook(dayCell(page))
  })

  test('today 10:00–11:00 and 18:00 at 15:00: first Passed, second Planned, the day stays black', async ({ page }) => {
    const yoga = pack('Yoga', 10, [planned(DAY, '10:00', '11:00'), planned(DAY, '18:00')])
    await mockSupabase(page, { signedIn: true, packs: [yoga], time: '15:00' })
    await page.goto('/')
    await expectCounters(openCurtain(page), 1, 1, 8)
    await isPlannedLook(dayCell(page))
    await expect(dayCell(page)).toContainText('10:00 Passed')
    await expect(dayCell(page)).toContainText('18:00 Planned')
  })

  test('a future day stays Planned', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10, [planned(FUTURE, '09:00')])] })
    await page.goto('/')
    await expectCounters(openCurtain(page), 0, 1, 9)
    await isPlannedLook(dayCell(page, FUTURE))
  })
})

test.describe('schedule and edit', () => {
  test('scheduling today on a time that is over saves it as passed', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10)], time: '15:00' })
    await page.goto('/')
    await dayCell(page).click()
    const times = page.locator('input[type="time"]')
    await times.nth(0).fill('10:00')
    await times.nth(1).fill('11:00')
    await page.getByRole('button', { name: 'Schedule session' }).click()
    await expect.poll(() => requests.find((r) => r.method === 'POST' && r.url.includes('/rest/v1/sessions'))?.body).toContain(
      '"status":"done"',
    )
  })

  test('scheduling today on a later time saves it as planned', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10)], time: '15:00' })
    await page.goto('/')
    await dayCell(page).click()
    await page.locator('input[type="time"]').nth(0).fill('18:00')
    await page.getByRole('button', { name: 'Schedule session' }).click()
    await expect.poll(() => requests.find((r) => r.method === 'POST' && r.url.includes('/rest/v1/sessions'))?.body).toContain(
      '"status":"planned"',
    )
  })

  test('moving a passed session today to a later time makes it Planned again', async ({ page }) => {
    const yoga = pack('Yoga', 10, [planned(DAY, '10:00', '11:00')])
    await mockSupabase(page, { signedIn: true, packs: [yoga], time: '15:00' })
    await page.goto('/')
    await expect(dayCell(page)).toContainText('10:00 Passed')
    await dayCell(page).click()
    const row = page.getByRole('listitem')
    await row.getByRole('button', { name: 'Edit', exact: true }).click()
    await row.locator('input[type="time"]').nth(0).fill('18:00')
    await row.locator('input[type="time"]').nth(1).fill('19:00')
    // Сервер збереже новий час — наступне читання поверне його.
    yoga.sessions[0].start_time = '18:00:00'
    yoga.sessions[0].end_time = '19:00:00'
    await row.getByRole('button', { name: 'Save time' }).click()
    await expect(dayCell(page)).toContainText('18:00 Planned')
    await expectCounters(openCurtain(page), 0, 1, 9)
  })
})

test.describe('page left open', () => {
  test('coming back to the page after the session is over shows it Passed, without loading again', async ({ page }) => {
    const { requests } = await mockSupabase(page, {
      signedIn: true,
      packs: [pack('Yoga', 10, [planned(DAY, '10:00', '11:00')])],
      time: '10:30',
    })
    await page.goto('/')
    await expect(dayCell(page)).toContainText('10:00 Planned')
    const loads = requests.filter((r) => r.method === 'GET' && r.url.includes('/rest/v1/packs')).length

    await setClock(page, '11:05')
    await comeBack(page)
    await expect(dayCell(page)).toContainText('10:00 Passed')
    await expectCounters(openCurtain(page), 1, 0, 9)
    expect(requests.filter((r) => r.method === 'GET' && r.url.includes('/rest/v1/packs')).length).toBe(loads)
  })
})

test.describe('All', () => {
  test('«All» counts past planned sessions of every calendar as Passed', async ({ page }) => {
    await mockSupabase(page, {
      signedIn: true,
      packs: [pack('Yoga', 5, [planned(PAST, '18:00')]), pack('English', 5, [planned(PAST, '09:00')])],
    })
    await page.goto('/')
    await page.getByRole('button', { name: 'All', exact: true }).click()
    const all = openCurtain(page)
    await expect(all.getByRole('heading', { name: 'All' })).toBeVisible()
    await expectCounters(all, 2, 0, 8)
    await isPassedLook(dayCell(page, PAST))
  })
})

test.describe('shared', () => {
  const view = '/?view=11111111-1111-4111-8111-111111111111'

  test('a shared calendar shows past sessions as Passed and future ones as Planned', async ({ page }) => {
    await mockSupabase(page, { shared: pack('Yoga', 10, [planned(PAST, '18:00'), planned(FUTURE, '09:00')]) })
    await page.goto(view)
    await expect(page.getByText('View only')).toBeVisible()
    const body = page.locator('body')
    await expectCounters(body, 1, 1, 8)
    await expect(page.getByText('18:00 Passed')).toBeVisible()
    await expect(page.getByText('09:00 Planned')).toBeVisible()
  })

  test('a shared page left open shows the session Passed once it is over', async ({ page }) => {
    await mockSupabase(page, { shared: pack('Yoga', 10, [planned(DAY, '10:00', '11:00')]), time: '10:30' })
    await page.goto(view)
    await expect(page.getByText('10:00 Planned')).toBeVisible()
    await setClock(page, '11:05')
    await comeBack(page)
    await expect(page.getByText('10:00 Passed')).toBeVisible()
    await expectCounters(page.locator('body'), 1, 0, 9)
  })
})
