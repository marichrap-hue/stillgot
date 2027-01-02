import { expect, test, type Locator, type Page } from '@playwright/test'
import { DAY, dayCell, mockSupabase, openCurtain, pack } from './mock-supabase'

// Spec «New fonts»: два шрифти, сім стилів тексту, довгі назви, один вигляд полів і кнопок.

const KIBERNETYK = 'Kibernetyk Mono'
const FIXEL = 'Fixel Display'
const phone = (page: Page) => page.viewportSize()!.width < 768

const sessions = [
  { date: '2026-12-02', status: 'done' as const, start_time: '18:00:00', end_time: '19:00:00' },
  { date: DAY, status: 'planned' as const, start_time: '18:00:00', end_time: '19:00:00' },
]
const calendars = (name = 'Yoga') => [{ ...pack(name, 10, sessions), share_token: '11111111-1111-4111-8111-111111111111' }]
const button = (scope: Locator | Page, name: string) => scope.getByRole('button', { name, exact: true })

async function style(el: Locator, font: string, size: number) {
  await expect(el).toHaveCSS('font-family', new RegExp(`^"${font}"`))
  await expect(el).toHaveCSS('font-size', `${size}px`)
}

// Увесь видимий текст: Kibernetyk — лише назви й великі числа, решта — Fixel; розміри — лише зі стилів;
// жоден рядок не виходить за край екрана.
async function expectFonts(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  // Повторюємо, доки шторка чи вікно не стане на місце.
  const wrong = () => page.evaluate(
    ([mono, sans]) => {
      const sizes = innerWidth < 768 ? [40, 36, 20, 18, 16, 14, 12] : [96, 36, 24, 20, 18, 14, 12]
      const found: string[] = []
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const el = node.parentElement!
        if (!node.textContent!.trim() || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
        if (el.closest('script, style, option, .sr-only, [inert], [aria-hidden="true"]')) continue
        const css = getComputedStyle(el)
        const size = parseFloat(css.fontSize)
        const font = css.fontFamily.split(',')[0].replaceAll('"', '')
        if (font !== (el.closest('h1') || size === 36 ? mono : sans)) found.push(`${node.textContent}: ${font}`)
        if (!sizes.includes(size)) found.push(`${node.textContent}: ${size}px`)
        // Цифри однакової ширини у Fixel мають перекреслений нуль — тому без них.
        if (css.fontVariantNumeric !== 'normal') found.push(`${node.textContent}: ${css.fontVariantNumeric}`)
        const range = document.createRange()
        range.selectNodeContents(node)
        const box = range.getBoundingClientRect()
        if (!el.closest('.truncate') && (box.left < -0.5 || box.right > innerWidth + 0.5)) found.push(`${node.textContent}: off the screen`)
      }
      return found
    },
    [KIBERNETYK, FIXEL],
  )
  await expect.poll(wrong).toEqual([])
}

test.describe('calendar', () => {
  test('name and large numbers are angular, the rest is Fixel; no scrolling', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: calendars() })
    await page.goto('/')
    const cal = openCurtain(page)
    await style(cal.getByRole('heading', { name: 'Yoga' }), KIBERNETYK, phone(page) ? 40 : 96)
    await style(cal.getByText('10', { exact: true }).first(), KIBERNETYK, 36)
    await style(cal.getByText('Paid', { exact: true }), FIXEL, phone(page) ? 16 : 18)
    await style(cal.getByText('01.12.26'), FIXEL, phone(page) ? 16 : 18)
    await style(cal.getByText('Not scheduled'), FIXEL, 12)
    await style(cal.getByText(phone(page) ? 'Dec 2026' : 'December 2026'), FIXEL, phone(page) ? 18 : 24)
    await style(cal.getByText('Mon', { exact: true }), FIXEL, 12)
    await style(dayCell(page).getByText('16', { exact: true }), FIXEL, phone(page) ? 16 : 18)
    await style(dayCell(page).getByText('18:00 Planned'), FIXEL, 14)
    await style(button(page, '+ New').first(), FIXEL, 20)
    await expectFonts(page)
    const scroll = await page.evaluate(() => [
      document.documentElement.scrollWidth - innerWidth,
      document.documentElement.scrollHeight - innerHeight,
    ])
    expect(Math.max(...scroll)).toBeLessThanOrEqual(0)
  })

  test('«All» and the shared calendar', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [...calendars(), pack('Piano', 8, sessions)] })
    await page.goto('/')
    await expect(openCurtain(page).getByRole('heading')).toBeVisible()
    await expectFonts(page)
    await page.unrouteAll({ behavior: 'ignoreErrors' })
    await mockSupabase(page, { shared: calendars()[0] })
    await page.goto('/?view=11111111-1111-4111-8111-111111111111')
    await expect(page.getByText('View only')).toBeVisible()
    await expectFonts(page)
  })

  test('both fonts come from the site itself', async ({ page }) => {
    const other: string[] = []
    page.on('request', (r) => {
      if (r.resourceType() === 'font' && new URL(r.url()).host !== new URL(page.url()).host) other.push(r.url())
    })
    await mockSupabase(page, { signedIn: true, packs: calendars('Їжачок Öl') })
    await page.goto('/')
    await expect(openCurtain(page).getByRole('heading')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replaceAll('"', '')))
    expect(new Set(loaded)).toEqual(new Set([KIBERNETYK, FIXEL]))
    expect(other).toEqual([])
  })

  test('without the fonts everything is still readable', async ({ page }) => {
    await page.route(/\.woff2/, (route) => route.abort())
    await mockSupabase(page, { signedIn: true, packs: calendars() })
    await page.goto('/')
    await expect(openCurtain(page).getByRole('heading', { name: 'Yoga' })).toBeVisible()
    await expect(dayCell(page)).toBeVisible()
  })
})

test.describe('long names', () => {
  const lines = (title: Locator) =>
    title.evaluate((el) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      const rects = [...range.getClientRects()]
      return {
        count: new Set(rects.map((r) => Math.round(r.top))).size,
        left: Math.min(...rects.map((r) => r.left)),
        right: Math.max(...rects.map((r) => r.right)),
      }
    })

  for (const { name, onPhone } of [
    { name: 'Англійська', onPhone: 1 },
    { name: 'Programming', onPhone: 1 },
    { name: 'Programmieren', onPhone: 2 },
    { name: 'Англійська мова', onPhone: 2 },
    { name: 'Donaudampfschifffahrtsgesellschaft', onPhone: 4 },
  ]) {
    test(`«${name}» is fully visible`, async ({ page }) => {
      await mockSupabase(page, { signedIn: true, packs: calendars(name) })
      await page.goto('/')
      const title = openCurtain(page).getByRole('heading')
      await expect(title).toHaveText(name)
      await page.evaluate(() => document.fonts.ready)
      const { count, left, right } = await lines(title)
      expect(left).toBeGreaterThanOrEqual(0)
      expect(right).toBeLessThanOrEqual(page.viewportSize()!.width)
      if (phone(page)) expect(count).toBe(onPhone)
      await style(title, KIBERNETYK, phone(page) ? 40 : 96)
      await expect(dayCell(page)).toBeInViewport({ ratio: 1 })
    })
  }
})

test.describe('forms and popups', () => {
  // Поля мають один вигляд, кнопки — один текст і одну висоту.
  async function expectParts(scope: Locator, page: Page) {
    for (const input of await scope.locator('input:not([type=radio]), select').all()) await style(input, FIXEL, phone(page) ? 16 : 18)
    const bars = scope.locator('button.justify-between').and(scope.locator('.bg-surface-inverse, .bg-error'))
    for (const bar of await bars.all()) {
      await style(bar, FIXEL, 14)
      if (await bar.locator('svg').count()) expect((await bar.boundingBox())!.height).toBe(40)
    }
    await expectFonts(page)
  }

  test('log in, sign up, reset password, new password', async ({ page }) => {
    await mockSupabase(page)
    await page.goto('/')
    await expectParts(openCurtain(page), page)
    await openCurtain(page).getByRole('button', { name: /forgot/i }).click()
    await expectParts(openCurtain(page), page)
    await button(page, 'Sign up').first().click()
    await expect(openCurtain(page).getByRole('heading', { name: 'Sign up' })).toBeVisible()
    await expect(page.locator('section [aria-hidden="true"] h1')).toHaveCount(0)
    await expectParts(openCurtain(page), page)
    await page.goto('about:blank')
    await page.goto('/#access_token=t.t.t&refresh_token=r&expires_in=3600&token_type=bearer&type=recovery')
    await expect(page.getByRole('heading', { name: 'New password' })).toBeVisible()
    await expectParts(page.getByRole('main'), page)
  })

  test('«+ New» and the dialog', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    const form = openCurtain(page)
    await expectParts(form, page)
    await form.getByLabel('Price per session').fill('80')
    await form.getByLabel('Amount', { exact: true }).fill('750')
    await form.getByLabel('Amount', { exact: true }).press('Tab')
    await expectParts(page.getByRole('dialog'), page)
  })

  test('day popup: 24 between the fields and the button, the time is visible', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: calendars() })
    await page.goto('/')
    await dayCell(page).click()
    const popup = page.locator('div.fixed').filter({ has: button(page, 'Schedule session') })
    await expectParts(popup, page)
    const field = (await popup.getByLabel('From').locator('xpath=..').boundingBox())!
    const bar = (await button(popup, 'Schedule session').boundingBox())!
    expect(Math.round(bar.y - field.y - field.height)).toBe(24)
    await button(popup, 'Edit').click()
    await expectParts(popup, page)
    for (const time of await popup.locator('input[type=time]').all())
      expect(await time.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
    await button(popup, 'Keep as is').click()
    await button(popup, 'Cancel').click()
    await style(button(popup, 'Yes'), FIXEL, 14)
    // Ні час, ні питання не розбиті на два рядки.
    for (const text of ['18:00–19:00', 'Cancel session?']) expect((await popup.getByText(text).boundingBox())!.height).toBeLessThanOrEqual(20)
    await expectParts(popup, page)
  })

  test('Share, Profile, Calendar settings', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: calendars() })
    await page.goto('/')
    const cal = openCurtain(page)
    await button(cal, 'Share calendar').click()
    await expect(cal.getByLabel('Link')).toBeVisible()
    await expectParts(cal, page)
    await button(cal, 'Close').first().click()

    await button(cal, 'Calendar settings').click()
    const settings = cal.getByTestId('calendar-settings')
    for (const row of ['Rename', 'Delete calendar']) {
      await button(settings, row).first().click()
      await expectParts(settings, page)
    }
    await button(cal, 'Calendar settings').click()

    await button(cal, 'Profile').click()
    for (const row of ['Change email', 'Change password', 'Default currency', 'Delete account']) {
      await cal.getByRole('button', { name: row }).first().click()
      await expectParts(cal, page)
    }
  })
})
