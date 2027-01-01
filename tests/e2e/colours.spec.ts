import { expect, test, type Locator, type Page } from '@playwright/test'
import { DAY, dayCell, mockSupabase, openCurtain, pack, type SessionRow } from './mock-supabase'

// Spec «New colours in two levels»: справжні кольори на екрані, а не назви в коді. Пройдений день і
// неактивна кнопка залежать від найближчого фону — білого чи сірого.

const WHITE = 'rgb(252, 252, 250)'
const GRAY_100 = 'rgb(229, 229, 227)'
const GRAY_300 = 'rgb(178, 178, 177)'
const GRAY_500 = 'rgb(128, 128, 126)'
const GRAY_700 = 'rgb(77, 77, 75)'
const GRAY_900 = 'rgb(26, 26, 25)'
const RED_700 = 'rgb(196, 27, 23)'

const PAST = '2026-12-10'
const EMPTY = '2026-12-23'

const session = (date: string): Omit<SessionRow, 'id'> => ({ date, status: 'planned', start_time: null, end_time: null })
const sessions = [session(PAST), session(DAY)]

// Два календарі: «All» — сіра шторка, Yoga — біла, Piano — сіра.
const two = () => [pack('Yoga', 10, sessions), { ...pack('Piano', 8, sessions), paid_on: '2026-12-02' }]

// Кнопка може з'явитися просто під курсором, тому спершу забираємо його: тут — кольори без наведення.
const bg = async (el: Locator, colour: string) => {
  await el.page().mouse.move(0, 0)
  await expect(el).toHaveCSS('background-color', colour)
}
const text = (el: Locator, colour: string) => expect(el).toHaveCSS('color', colour)
const line = (el: Locator, colour: string) => expect(el).toHaveCSS('border-top-color', colour)

// Відкрити шторку; якщо вона вже відкрита — нічого не робити.
async function open(page: Page, name: string) {
  await expect(openCurtain(page).getByRole('heading').first()).toBeVisible()
  if (await openCurtain(page).getByRole('heading', { name, exact: true }).count()) return
  await page.getByRole('button', { name, exact: true }).first().click()
}
const curtain = (page: Page) => page.locator('section', { has: page.locator(':scope > div:not([inert]):not([aria-hidden])') })
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true })

// Запит, на який сервер ще не відповів: кнопка чекає («Wait…»).
const hang = (page: Page, path: string, method: string) =>
  page.route(`**${path}**`, (route) => (route.request().method() === method ? undefined : route.fallback()))

async function inactive(el: Locator, fill: string, colour: string) {
  await expect(el).toBeDisabled()
  await bg(el, fill)
  await text(el, colour)
  await expect(el).toHaveCSS('opacity', '1')
}

async function expectCalendar(cal: Locator, page: Page, passedDay: string) {
  await bg(dayCell(page, PAST), passedDay)
  await text(dayCell(page, PAST), GRAY_700)
  await bg(dayCell(page), GRAY_900)
  await text(dayCell(page), WHITE)
  for (const date of [PAST, DAY, EMPTY]) await line(dayCell(page, date), GRAY_300)
  await text(cal.getByText('Mon', { exact: true }), GRAY_700)
}

test.describe('calendar', () => {
  for (const { name, curtainColour, passedDay } of [
    { name: 'All', curtainColour: GRAY_100, passedDay: WHITE },
    { name: 'Yoga', curtainColour: WHITE, passedDay: GRAY_100 },
    { name: 'Piano', curtainColour: GRAY_100, passedDay: WHITE },
  ]) {
    test(`«${name}»: days, lines and weekdays are seen on its background`, async ({ page }) => {
      await mockSupabase(page, { signedIn: true, packs: two() })
      await page.goto('/')
      await open(page, name)
      await expect(openCurtain(page).getByRole('heading', { name })).toBeVisible()
      await bg(curtain(page), curtainColour)
      await expectCalendar(openCurtain(page), page, passedDay)
    })
  }

  test('switching curtains: each keeps its own passed day', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: two() })
    await page.goto('/')
    for (const [name, passedDay] of [['Yoga', GRAY_100], ['Piano', WHITE], ['Yoga', GRAY_100]] as const) {
      await open(page, name)
      await expect(openCurtain(page).getByRole('heading', { name })).toBeVisible()
      await bg(dayCell(page, PAST), passedDay)
    }
  })

  test('the shared calendar has the same colours', async ({ page }) => {
    await mockSupabase(page, { shared: pack('Yoga', 10, sessions) })
    await page.goto('/?view=token')
    const body = page.locator('#root')
    const day = (n: string) => body.getByRole('button').filter({ has: page.getByText(n, { exact: true }) }).first()
    await bg(body.locator(':scope > div'), GRAY_100)
    await bg(day('10'), WHITE)
    await text(day('10'), GRAY_700)
    await bg(day('16'), GRAY_900)
    await text(day('16'), WHITE)
    await line(day('23'), GRAY_300)
    await text(body.getByText('View only'), GRAY_700)
  })

  test('counters: «Passed» is grey, as a passed day; the others are black', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10, sessions)] })
    await page.goto('/')
    for (const [name, label, number] of [
      ['Passed', GRAY_700, GRAY_500],
      ['Planned', GRAY_900, GRAY_900],
      ['Not scheduled', GRAY_900, GRAY_900],
    ] as const) {
      const el = openCurtain(page).locator('span.type-caption', { hasText: new RegExp(`^${name}$`) })
      await text(el, label)
      await text(el.locator('xpath=following-sibling::span'), number)
    }
  })

  test('the pointer over an empty day is seen on both backgrounds', async ({ page, isMobile, hasTouch }) => {
    test.skip(isMobile || hasTouch, 'no pointer on the phone')
    await mockSupabase(page, { signedIn: true, packs: two() })
    await page.goto('/')
    for (const name of ['Yoga', 'Piano']) {
      await open(page, name)
      await expect(openCurtain(page).getByRole('heading', { name })).toBeVisible()
      const day = dayCell(page, EMPTY)
      await bg(day, 'rgba(0, 0, 0, 0)')
      await expect(day).toHaveCSS('outline-style', 'none')
      await day.hover()
      await expect(day).toHaveCSS('outline', `1px solid ${GRAY_500}`)
      await expect(day).toHaveCSS('cursor', 'pointer')
    }
  })
})

test.describe('forms and popups', () => {
  const yoga = () => pack('Yoga', 10, sessions) // єдиний календар — на сірій шторці

  async function expectPopup(el: Locator) {
    await bg(el, WHITE)
    await text(el, GRAY_900)
    await line(el, GRAY_900)
  }

  test('the popup of a day: white, hint, buttons, wrong time', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await dayCell(page).click()
    const panel = openCurtain(page).locator('div.fixed')
    await expectPopup(panel)
    await text(panel.getByText('Optional'), GRAY_700)
    await expect(panel.getByRole('listitem').first()).toHaveCSS('border-bottom-color', GRAY_300)
    const main = button(panel, 'Schedule session')
    await bg(main, GRAY_900)
    await text(main, WHITE)
    await text(main.locator('svg'), WHITE)
    await panel.locator('input[type="time"]').nth(0).fill('11:00')
    await panel.locator('input[type="time"]').nth(1).fill('10:00')
    await inactive(main, GRAY_100, GRAY_700)
    await text(main.locator('svg'), GRAY_700)
    await text(panel.getByText('Are you Benjamin Button'), RED_700)

    await hang(page, '/rest/v1/sessions', 'DELETE')
    await button(panel, 'Cancel').click()
    const yes = button(panel, 'Yes')
    await bg(yes, RED_700)
    await text(yes, WHITE)
    await yes.click()
    await inactive(button(panel, '…'), GRAY_100, GRAY_700)
  })

  test('Share: white; while waiting the button is light', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await hang(page, '/rest/v1/packs', 'PATCH')
    await page.goto('/')
    await button(openCurtain(page), 'Share calendar').click()
    const panel = openCurtain(page).locator('div.w-80')
    await expectPopup(panel)
    const main = button(panel, 'Create link')
    await bg(main, GRAY_900)
    await main.click()
    await inactive(button(panel, 'Wait…'), GRAY_100, GRAY_700)
  })

  test('Profile: white, values, delete button', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await hang(page, '/rpc/delete_my_account', 'POST')
    await page.goto('/')
    await button(openCurtain(page), 'Profile').click()
    const panel = openCurtain(page).locator('div.absolute').filter({ hasText: 'Change password' })
    await expectPopup(panel)
    await text(panel.getByText('EUR', { exact: true }).first(), GRAY_700)
    await button(panel, 'Delete account').click()
    await button(panel, 'Delete account').last().click()
    const last = button(panel, 'Delete my account for good')
    await bg(last, RED_700)
    await text(last, WHITE)
    await last.click()
    await inactive(button(panel, 'Wait…'), GRAY_100, GRAY_700)
  })

  test('Calendar settings: white, error, delete button', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await hang(page, '/rest/v1/packs', 'DELETE')
    await page.goto('/')
    await button(openCurtain(page), 'Calendar settings').click()
    const panel = openCurtain(page).getByTestId('calendar-settings')
    await expectPopup(panel)
    await button(panel, 'Rename').click()
    await panel.locator('input').fill('')
    await button(panel, 'Save name').click()
    await text(panel.getByText('What shall we call this calendar?'), RED_700)
    await expect(panel.locator('input').locator('xpath=..')).toHaveCSS('border-color', RED_700)
    await button(panel, 'Delete calendar').click()
    await button(panel, 'Delete calendar').last().click()
    const last = button(panel, 'Delete for good')
    await bg(last, RED_700)
    await last.click()
    await inactive(button(panel, 'Wait…'), GRAY_100, GRAY_700)
  })

  test('the dialog: white over a dimmed page; «Apply» and the options with an empty field', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    const form = openCurtain(page)
    await form.getByLabel('Price per session').fill('80')
    await form.getByLabel('Amount', { exact: true }).fill('750')
    await form.getByLabel('Amount', { exact: true }).press('Tab')
    const dialog = page.getByRole('dialog')
    await expectPopup(dialog)
    const scrim = await dialog.evaluate((el) => getComputedStyle(el, '::backdrop').backgroundColor)
    expect(scrim).toMatch(/ \/ 0\.25\)$|, 0\.25\)$/)
    const [chosen, other] = [dialog.locator('label:has(input[type="radio"])').nth(0), dialog.locator('label:has(input[type="radio"])').nth(1)]
    await bg(chosen, GRAY_900)
    await text(chosen, WHITE)
    await bg(other, WHITE)
    await dialog.getByLabel('Sessions', { exact: true }).fill('')
    await bg(chosen, GRAY_100)
    await text(chosen, GRAY_700)
    await inactive(button(dialog, 'Apply'), GRAY_100, GRAY_700)
  })

  test('«Create calendar» while waiting: Gray 300 on grey, Gray 100 on white', async ({ page }) => {
    for (const { packs, fill, colour } of [
      { packs: [], fill: GRAY_300, colour: WHITE },
      { packs: [yoga()], fill: GRAY_100, colour: GRAY_700 },
    ]) {
      await mockSupabase(page, { signedIn: true, packs })
      await hang(page, '/rest/v1/packs', 'POST')
      await page.goto('/')
      if (packs.length) await open(page, '+ New')
      const form = openCurtain(page)
      await text(form.getByText('Yoga, English…'), GRAY_700)
      await form.getByLabel('Name').fill('Piano')
      await form.getByLabel('Price per session').fill('10')
      await form.getByLabel('Sessions', { exact: true }).fill('5')
      await bg(button(form, 'Create calendar'), GRAY_900)
      await button(form, 'Create calendar').click()
      await inactive(button(form, 'Wait…'), fill, colour)
      await page.unrouteAll({ behavior: 'ignoreErrors' })
    }
  })

  test('log in stands on grey, sign up on white: waiting button and error', async ({ page }) => {
    const { fail } = await mockSupabase(page)
    await fail('/auth/v1/token', 400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' })
    await page.goto('/')
    const send = async () => {
      await openCurtain(page).getByLabel('Email', { exact: true }).fill('test@example.com')
      await openCurtain(page).locator('input[autocomplete*="password"]').fill('12345678')
      await openCurtain(page).locator('button[type="submit"]').click()
    }
    await bg(curtain(page), GRAY_100)
    await send()
    await text(openCurtain(page).getByText('Wrong email or password.'), RED_700)
    await expect(openCurtain(page).getByLabel('Email', { exact: true }).locator('xpath=..')).toHaveCSS('border-color', RED_700)
    await hang(page, '/auth/v1/token', 'POST')
    await send()
    await inactive(button(openCurtain(page), 'Wait…'), GRAY_300, WHITE)

    await hang(page, '/auth/v1/signup', 'POST')
    await open(page, 'Sign up')
    await expect(openCurtain(page).getByRole('heading', { name: 'Sign up' })).toBeVisible()
    await bg(curtain(page), WHITE)
    await send()
    await inactive(button(openCurtain(page), 'Wait…'), GRAY_100, GRAY_700)
  })

  test('new password stands on grey', async ({ page }) => {
    await mockSupabase(page)
    await hang(page, '/auth/v1/user', 'PUT')
    await page.goto('/#access_token=t.t.t&refresh_token=r&expires_in=3600&token_type=bearer&type=recovery')
    await expect(page.getByRole('heading', { name: 'New password' })).toBeVisible()
    await bg(page.getByRole('main'), GRAY_100)
    await page.locator('input').fill('12345678')
    await button(page.locator('form'), 'Save password').click()
    await inactive(button(page.locator('form'), 'Wait…'), GRAY_300, WHITE)
  })
})
