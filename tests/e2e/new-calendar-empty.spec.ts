import { expect, test, type Locator, type Page } from '@playwright/test'
import { MOCK_SUPABASE_URL } from '../../playwright.config'
import { DAY, mockSupabase, openCurtain, pack } from './mock-supabase'

// Спец «New calendar form opens empty»: після створення календаря форма «+ New» наступного разу
// відкривається порожньою, із сьогоднішньою датою оплати; поки календар не створено, введене лишається.

interface Values {
  name: string
  price: string
  amount: string
  sessions: string
  currency: string
  paidOn: string
}

const YOGA: Values = { name: 'Yoga', price: '75', amount: '750', sessions: '10', currency: 'UAH', paidOn: '2026-12-05' }
const ENGLISH: Values = { name: 'English', price: '20', amount: '160', sessions: '8', currency: 'USD', paidOn: '' }
const empty = (currency: string): Values => ({ name: '', price: '', amount: '', sessions: '', currency, paidOn: DAY })

// Шторка «+ New» — завжди перша, відкрита вона чи закрита.
const newCurtain = (page: Page) => page.locator('section').first()

const fields = (scope: Locator) => ({
  name: scope.getByLabel('Name'),
  price: scope.getByLabel('Price per session'),
  amount: scope.getByLabel('Amount', { exact: true }),
  sessions: scope.getByLabel('Sessions', { exact: true }),
  currency: scope.locator('select'),
  paidOn: scope.getByLabel('Paid on'),
})

async function fill(page: Page, v: Values) {
  const f = fields(openCurtain(page))
  await f.name.fill(v.name)
  await f.price.fill(v.price)
  await f.amount.fill(v.amount)
  // Кількість занять рахує сама форма, коли виходимо з поля суми.
  await f.amount.press('Tab')
  await expect(f.sessions).toHaveValue(v.sessions)
  await f.currency.selectOption(v.currency)
  await f.paidOn.fill(v.paidOn)
}

async function expectValues(scope: Locator, v: Values) {
  const f = fields(scope)
  for (const key of Object.keys(v) as (keyof Values)[]) await expect(f[key], key).toHaveValue(v[key])
}

const create = (page: Page) => openCurtain(page).getByRole('button', { name: 'Create calendar' }).click()
const openStrip = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const expectOpen = (page: Page, name: string) =>
  expect(openCurtain(page).getByRole('heading', { name, exact: true })).toBeVisible()

async function openNew(page: Page) {
  await openStrip(page, '+ New')
  await expectOpen(page, 'New calendar')
}

// Перехопити створення календаря; решта запитів іде у звичайну підставну базу.
const onCreateRequest = (page: Page, handle: () => Promise<{ status: number } | null>) =>
  page.route(`${MOCK_SUPABASE_URL}/rest/v1/packs**`, async (route) => {
    const answer = route.request().method() === 'POST' ? await handle() : null
    if (!answer) return route.fallback()
    return route.fulfill({
      status: answer.status,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'internal error' }),
    })
  })

const GENERIC = 'Something went wrong. Try again.'

test.describe('opens empty (US1)', () => {
  test('after creating a calendar every field is empty', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await fill(page, YOGA)
    await create(page)
    await expectOpen(page, 'Yoga')
    await openNew(page)
    await expectValues(openCurtain(page), empty('EUR'))
  })

  for (const [currency, expected] of [
    ['PLN', 'PLN'],
    [null, 'EUR'],
  ] as const) {
    test(`profile currency ${currency ?? 'not chosen'} → ${expected}`, async ({ page }) => {
      await mockSupabase(page, { signedIn: true, currency })
      await page.goto('/')
      await fill(page, YOGA)
      await create(page)
      await expectOpen(page, 'Yoga')
      await openNew(page)
      await expectValues(openCurtain(page), empty(expected))
    })
  }

  test('an error of an earlier attempt is gone', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    let broken = true
    await onCreateRequest(page, async () => (broken ? { status: 500 } : null))
    await page.goto('/')
    await fill(page, YOGA)
    await create(page)
    await expect(openCurtain(page).getByText(GENERIC)).toBeVisible()
    broken = false
    await create(page)
    await expectOpen(page, 'Yoga')
    await openNew(page)
    await expectValues(openCurtain(page), empty('EUR'))
    await expect(openCurtain(page).getByText(GENERIC)).toHaveCount(0)
  })

  test('the next calendar is saved only with its own values', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await fill(page, YOGA)
    await create(page)
    await expectOpen(page, 'Yoga')
    await openNew(page)
    await expectValues(openCurtain(page), empty('EUR'))
    // Дату не чіпаємо: іде сьогоднішня, а не дата попереднього календаря.
    const f = fields(openCurtain(page))
    await f.name.fill(ENGLISH.name)
    await f.amount.fill(ENGLISH.amount)
    await f.sessions.fill(ENGLISH.sessions)
    await create(page)
    await expectOpen(page, 'English')
    const posts = requests.filter((r) => r.method === 'POST' && r.url.includes('/rest/v1/packs'))
    expect(posts).toHaveLength(2)
    expect(JSON.parse(posts[1].body!)).toEqual({
      name: 'English',
      total: 8,
      amount: 160,
      currency: 'EUR',
      paid_on: DAY,
    })
  })

  test('«+ New» that opens by itself after the last calendar is deleted is empty', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await fill(page, YOGA)
    await create(page)
    await expectOpen(page, 'Yoga')
    await openCurtain(page).getByRole('button', { name: 'Calendar settings' }).click()
    const settings = openCurtain(page).getByTestId('calendar-settings')
    await settings.getByRole('button', { name: 'Delete calendar', exact: true }).click()
    await settings.getByRole('button', { name: 'Delete calendar', exact: true }).last().click()
    await settings.getByRole('button', { name: 'Delete for good' }).click()
    await expectOpen(page, 'New calendar')
    await expectValues(openCurtain(page), empty('EUR'))
  })

  test('opened again in the middle of the switch → empty', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await fill(page, YOGA)
    // Звичайний click() чекає кінця анімації, тому натискаємо зсередини сторінки, щойно вона почалась.
    const wasRunning = page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          const curtain = document.querySelector('section')!
          const body = curtain.firstElementChild as HTMLElement
          const tick = () => {
            const move = curtain.getAnimations().find((a) => Number(a.currentTime) > 50)
            if (!body.inert || !move) return requestAnimationFrame(tick)
            const running = move.playState === 'running'
            curtain.querySelector<HTMLElement>(':scope > div:last-child button')!.click()
            resolve(running)
          }
          tick()
        }),
    )
    await create(page)
    expect(await wasRunning).toBe(true)
    await expectOpen(page, 'New calendar')
    await expectValues(openCurtain(page), empty('EUR'))
  })
})

test.describe('nothing is lost before the calendar exists (US2)', () => {
  test('a look into another calendar keeps everything typed', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [pack('Piano', 5)] })
    await page.goto('/')
    await openNew(page)
    await fill(page, YOGA)
    await openStrip(page, 'Piano')
    await expectOpen(page, 'Piano')
    await openNew(page)
    await expectValues(openCurtain(page), YOGA)
  })

  test('a failed check keeps everything typed', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 5)] })
    await page.goto('/')
    await openNew(page)
    await fill(page, YOGA)
    await create(page)
    await expect(openCurtain(page).getByText('This calendar already exists.')).toBeVisible()
    await expectValues(openCurtain(page), YOGA)
  })

  test('a failed save keeps everything typed', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await onCreateRequest(page, async () => ({ status: 500 }))
    await page.goto('/')
    await fill(page, YOGA)
    await create(page)
    await expect(openCurtain(page).getByText(GENERIC)).toBeVisible()
    await expectValues(openCurtain(page), YOGA)
  })

  test('the form is emptied once, not on every opening', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await fill(page, YOGA)
    await create(page)
    await expectOpen(page, 'Yoga')
    await openNew(page)
    await expectValues(openCurtain(page), empty('EUR'))
    await fill(page, ENGLISH)
    await openStrip(page, 'Yoga')
    await expectOpen(page, 'Yoga')
    await openNew(page)
    await expectValues(openCurtain(page), ENGLISH)
  })

  test('another calendar opened while the new one is being saved', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [pack('Piano', 5)] })
    let save = () => {}
    const saved = new Promise<void>((resolve) => (save = resolve))
    await onCreateRequest(page, async () => {
      await saved
      return null
    })
    await page.goto('/')
    await openNew(page)
    await fill(page, YOGA)
    await create(page)
    await openStrip(page, 'Piano')
    await expectOpen(page, 'Piano')
    save()
    await expectOpen(page, 'Yoga')
    await openNew(page)
    await expectValues(openCurtain(page), empty('EUR'))
  })
})

test('the closing form keeps its values, nothing disappears (US3)', async ({ page }) => {
  await mockSupabase(page, { signedIn: true })
  await page.goto('/')
  await fill(page, YOGA)
  await create(page)
  await expectOpen(page, 'Yoga')
  await expectValues(newCurtain(page), YOGA)
  // І коли анімація вже закінчилась.
  await newCurtain(page).evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)))
  await expectValues(newCurtain(page), YOGA)
})
