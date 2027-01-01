import { expect, test, type Page } from '@playwright/test'
import { MOCK_SUPABASE_URL } from '../../playwright.config'
import { DAY, mockSupabase, openCurtain, pack, setClock } from './mock-supabase'

// Спец «Order and date in the new calendar form»: порядок полів у «+ New» і дата оплати,
// яка одразу сьогоднішня.

const form = (page: Page) => {
  const scope = openCurtain(page)
  return {
    name: scope.getByLabel('Name'),
    price: scope.getByLabel('Price per session'),
    sessions: scope.getByLabel('Sessions', { exact: true }),
    amount: scope.getByLabel('Amount', { exact: true }),
    currency: scope.locator('select'),
    paidOn: scope.getByLabel('Paid on'),
    create: scope.getByRole('button', { name: 'Create calendar' }),
  }
}

test.describe('order of the fields (US1)', () => {
  test.beforeEach(async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
  })

  test('two rows: price and sessions, then amount and currency', async ({ page }) => {
    const f = form(page)
    const box = async (key: keyof typeof f) => (await f[key].locator('xpath=..').boundingBox())! // рамка поля
    const [name, price, sessions, amount, currency, paidOn] = [
      await box('name'),
      await box('price'),
      await box('sessions'),
      await box('amount'),
      await box('currency'),
      await box('paidOn'),
    ]
    const sameRow = (a: typeof name, b: typeof name) => a.y < b.y + b.height && b.y < a.y + a.height
    const below = (a: typeof name, b: typeof name) => a.y >= b.y + b.height
    expect(below(price, name)).toBe(true)
    expect(sameRow(price, sessions)).toBe(true)
    expect(sessions.x).toBeGreaterThanOrEqual(price.x + price.width)
    expect(below(amount, price)).toBe(true)
    expect(sameRow(amount, currency)).toBe(true)
    expect(currency.x).toBeGreaterThanOrEqual(amount.x + amount.width)
    expect(below(paidOn, amount)).toBe(true)
    // Праві поля — рівно одне під одним, і ніщо не виходить за екран.
    expect(currency.x).toBeCloseTo(sessions.x, 0)
    expect(sessions.x + sessions.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  })

  test('Tab goes through the fields in the same order', async ({ page }) => {
    const f = form(page)
    await f.name.focus()
    for (const key of ['price', 'sessions', 'amount', 'currency', 'paidOn'] as const) {
      await page.keyboard.press('Tab')
      await expect(f[key], key).toBeFocused()
    }
    // У полі дати кілька зупинок: день, місяць, рік, хрестик, календарик.
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab')
      if (await f.create.evaluate((el) => el === document.activeElement)) break
    }
    await expect(f.create).toBeFocused()
  })

  test('price and sessions give the amount', async ({ page }) => {
    const f = form(page)
    await f.price.fill('75')
    await f.sessions.fill('10')
    await f.sessions.press('Tab')
    await expect(f.amount).toHaveValue('750')
  })

  test('sessions and amount empty → the browser points to Sessions', async ({ page }) => {
    const f = form(page)
    await f.name.fill('Yoga')
    await f.price.fill('75')
    await f.create.click()
    await expect(f.sessions).toBeFocused()
  })

  test('sessions and amount 0 → one error, under Sessions', async ({ page }) => {
    const f = form(page)
    await f.name.fill('Yoga')
    await f.price.fill('75')
    await f.sessions.fill('0')
    await f.amount.fill('0')
    await f.create.click()
    const error = openCurtain(page).getByText('Sessions must be a whole number')
    await expect(error).toBeVisible()
    await expect(openCurtain(page).locator('[aria-invalid="true"]')).toHaveCount(1)
    await expect(openCurtain(page).getByText('How much did you pay for the pack?')).toHaveCount(0)
    const box = (await error.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  })
})

const NEXT_DAY = '2026-12-17'
const OTHER_DAY = '2026-12-05'

const openStrip = async (page: Page, name: string, heading = name) => {
  await page.getByRole('button', { name, exact: true }).click()
  await expect(openCurtain(page).getByRole('heading', { name: heading, exact: true })).toBeVisible()
}

// Повернутися на відкриту сторінку: вкладка знову видима.
const comeBack = (page: Page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))

// Усе, крім дати; після Tab сума порахована.
async function fillYoga(page: Page) {
  const f = form(page)
  await f.name.fill('Yoga')
  await f.price.fill('75')
  await f.sessions.fill('10')
  await f.sessions.press('Tab')
  await expect(f.amount).toHaveValue('750')
}

test.describe('payment date (US2)', () => {
  for (const [title, date, badge] of [
    ['untouched → today', undefined, '10Paid16.12.26'],
    ['changed → the chosen day', OTHER_DAY, '10Paid05.12.26'],
    ['cleared → no date', '', '10Paid'],
  ] as const) {
    test(title, async ({ page }) => {
      const { requests } = await mockSupabase(page, { signedIn: true })
      await page.goto('/')
      const { paidOn, create } = form(page)
      await expect(paidOn).toHaveValue(DAY)
      await fillYoga(page)
      if (date !== undefined) await paidOn.fill(date)
      await create.click()
      await expect(openCurtain(page).getByRole('heading', { name: 'Yoga', exact: true })).toBeVisible()
      await expect(openCurtain(page).locator('div.bg-surface-inverse', { hasText: 'Paid' }).first()).toHaveText(badge)
      const post = requests.find((r) => r.method === 'POST' && r.url.includes('/rest/v1/packs'))!
      expect(JSON.parse(post.body!).paid_on).toBe(date === undefined ? DAY : date || null)
    })
  }

  const icons = (page: Page) => ({
    clear: openCurtain(page).getByRole('button', { name: 'Clear date' }),
    choose: openCurtain(page).getByRole('button', { name: 'Choose date' }),
  })

  test('the cross clears the date and disappears until there is a date again', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    const { paidOn } = form(page)
    const { clear, choose } = icons(page)
    // Хрестик і календарик — поруч, у правому краї поля.
    const [x, cal, line] = [(await clear.locator('svg').boundingBox())!, (await choose.locator('svg').boundingBox())!, (await form(page).create.boundingBox())!]
    expect(cal.x - (x.x + x.width)).toBeLessThanOrEqual(8)
    expect(line.x + line.width - cal.x - cal.width).toBeCloseTo(9, 0) // відступ поля 8 і рамка 1
    await clear.click()
    await expect(paidOn).toHaveValue('')
    await expect(clear).toHaveCount(0)
    await expect(choose).toBeFocused()
    await fillYoga(page)
    await expect(paidOn).toHaveValue('')
    await paidOn.fill(OTHER_DAY)
    await expect(clear).toBeVisible()
  })

  test('the cross works with the keyboard', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await icons(page).clear.focus()
    await page.keyboard.press('Enter')
    await expect(form(page).paidOn).toHaveValue('')
  })

  test('the calendar icon opens the date picker', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLInputElement.prototype.showPicker = function () {
        document.body.dataset.picker = this.type
      }
    })
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await icons(page).choose.click()
    await expect(page.locator('body')).toHaveAttribute('data-picker', 'date')
    await expect(form(page).paidOn).toHaveValue(DAY)
  })

  test('the field is announced as «Paid on», without the names of the icons', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await expect(form(page).paidOn).toHaveAccessibleName('Paid on Optional')
  })

  for (const [title, date] of [
    ['changed', OTHER_DAY],
    ['cleared', ''],
  ] as const) {
    test(`${title}: stays after a look into another calendar and on the next day`, async ({ page }) => {
      await mockSupabase(page, { signedIn: true, packs: [pack('Piano', 5)] })
      await page.goto('/')
      await openStrip(page, '+ New', 'New calendar')
      await form(page).paidOn.fill(date)
      await openStrip(page, 'Piano')
      await setClock(page, '09:00', NEXT_DAY)
      await openStrip(page, '+ New', 'New calendar')
      await comeBack(page)
      await expect(form(page).paidOn).toHaveValue(date)
    })
  }

  test('untouched: follows the day when the form is opened again', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [pack('Piano', 5)] })
    await page.goto('/')
    await openStrip(page, '+ New', 'New calendar')
    await expect(form(page).paidOn).toHaveValue(DAY)
    await openStrip(page, 'Piano')
    await setClock(page, '09:00', NEXT_DAY)
    await openStrip(page, '+ New', 'New calendar')
    await expect(form(page).paidOn).toHaveValue(NEXT_DAY)
  })

  test('untouched: follows the day on return to the tab', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await expect(form(page).paidOn).toHaveValue(DAY)
    await setClock(page, '09:00', NEXT_DAY)
    await comeBack(page)
    await expect(form(page).paidOn).toHaveValue(NEXT_DAY)
  })

  test('midnight passes with the form in front: the date on the screen is saved', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await fillYoga(page)
    await setClock(page, '00:01', NEXT_DAY)
    const shown = await form(page).paidOn.inputValue()
    await form(page).create.click()
    await expect(openCurtain(page).getByRole('heading', { name: 'Yoga', exact: true })).toBeVisible()
    const post = requests.find((r) => r.method === 'POST' && r.url.includes('/rest/v1/packs'))!
    expect(JSON.parse(post.body!).paid_on).toBe(shown)
  })

  test('a failed save keeps the date', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.route(`${MOCK_SUPABASE_URL}/rest/v1/packs**`, (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"internal error"}' })
        : route.fallback(),
    )
    await page.goto('/')
    await fillYoga(page)
    await form(page).paidOn.fill(OTHER_DAY)
    await form(page).create.click()
    await expect(openCurtain(page).getByText('Something went wrong. Try again.')).toBeVisible()
    await expect(form(page).paidOn).toHaveValue(OTHER_DAY)
  })
})

test.describe('shortly after midnight in Kyiv', () => {
  test.use({ timezoneId: 'Europe/Kyiv' })

  test('Paid on is the local day, not the UTC one', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.clock.setFixedTime(new Date('2026-12-15T22:30:00Z')) // 00:30 16 грудня в Києві
    await page.goto('/')
    await expect(form(page).paidOn).toHaveValue('2026-12-16')
  })
})
