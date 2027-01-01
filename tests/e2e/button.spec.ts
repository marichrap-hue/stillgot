import { expect, test, type Locator } from '@playwright/test'
import { DAY, dayCell, mockSupabase, openCurtain, pack } from './mock-supabase'

// Spec «Kit by the standards», components.md: одна кнопка всюди — висота, кути, наведення, натиск, фокус.

const BLACK = 'rgb(26, 26, 25)'
const LOOKS = { primary: [BLACK, 'rgb(77, 77, 75)'], danger: ['rgb(196, 27, 23)', 'rgb(143, 20, 17)'], secondary: ['rgb(252, 252, 250)', 'rgb(229, 229, 227)'] }

async function expectButton(el: Locator, variant: keyof typeof LOOKS) {
  const page = el.page()
  const [rest, hover] = LOOKS[variant]
  await page.mouse.move(0, 0)
  await expect(el).toHaveCSS('background-color', rest)
  await expect(el).toHaveCSS('cursor', 'pointer')
  expect((await el.boundingBox())!.height).toBe(40)
  await expect(el).toHaveCSS('border-radius', '2px')
  await expect(el.locator('svg')).toHaveCount(variant === 'primary' ? 1 : 0)

  // На телефоні наведення немає: вигляд міняє лише натиск.
  await el.hover()
  const canHover = await page.evaluate(() => matchMedia('(hover: hover)').matches)
  await expect(el).toHaveCSS('background-color', canHover ? hover : rest)
  await page.mouse.down()
  await expect(el).toHaveCSS('background-color', hover)
  await page.mouse.move(0, 0) // відпускаємо поза кнопкою, щоб не натиснути її
  await page.mouse.up()

  await page.keyboard.press('Shift') // далі — клавіатура, тож рамку фокуса видно
  await el.focus()
  await expect(el).toHaveCSS('outline', `1px solid ${BLACK}`)
  await expect(el).toHaveCSS('outline-offset', '2px')
}

test('buttons of the popups', async ({ page }) => {
  await mockSupabase(page, {
    signedIn: true,
    packs: [pack('Yoga', 10, [{ date: DAY, status: 'planned', start_time: '18:00:00', end_time: '19:00:00' }])],
  })
  await page.goto('/')
  const cal = openCurtain(page)
  const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true }).last()

  const settings = cal.getByTestId('calendar-settings')
  await button(cal, 'Calendar settings').click()
  await button(settings, 'Delete calendar').click()
  await expectButton(button(settings, 'Delete calendar'), 'primary')
  await button(settings, 'Delete calendar').click()
  await expectButton(button(settings, 'Delete for good'), 'danger')
  await expectButton(button(settings, 'Cancel'), 'secondary')
  await button(settings, 'Close settings').click()

  await dayCell(page).click()
  const day = page.locator('div.fixed')
  await expectButton(button(day, 'Schedule session'), 'primary')
  await button(day, 'Cancel').click()
  await expectButton(button(day, 'Yes'), 'danger')
  await expectButton(button(day, 'Keep'), 'secondary')
})

test('the button of a form', async ({ page }) => {
  await mockSupabase(page, { signedIn: true })
  await page.goto('/')
  await expectButton(page.getByRole('button', { name: 'Create calendar' }), 'primary')
})

// «Cancel» стоїть на місці натиснутої кнопки, тож подвійний клік нічого не видаляє.
test('a double click on delete deletes nothing', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10, [])] })
  const sent: string[] = []
  page.on('request', (r) => r.method() !== 'GET' && r.method() !== 'OPTIONS' && sent.push(`${r.method()} ${r.url()}`))
  await page.goto('/')
  const cal = openCurtain(page)
  const last = (scope: Locator, name: string) => scope.getByRole('button', { name }).last()

  const settings = cal.getByTestId('calendar-settings')
  await cal.getByRole('button', { name: 'Calendar settings' }).click()
  await last(settings, 'Delete calendar').click()
  await last(settings, 'Delete calendar').dblclick()
  await expect(settings.getByRole('button', { name: 'Delete for good' })).toHaveCount(0)
  await last(settings, 'Close settings').click()

  await cal.getByRole('button', { name: 'Profile', exact: true }).click()
  await cal.getByRole('button', { name: 'Delete account' }).click()
  await last(cal, 'Delete account').dblclick()
  await expect(cal.getByRole('button', { name: 'Delete my account for good' })).toHaveCount(0)
  expect(sent.filter((r) => /packs|delete_my_account/.test(r))).toEqual([])
})

test('a text action loses its underline under the pointer and when pressed', async ({ page }) => {
  await mockSupabase(page, { signedIn: false })
  await page.goto('/')
  const el = page.getByRole('button', { name: 'Forgot password?' })
  await expect(el).toHaveCSS('text-decoration-line', 'underline')
  await expect(el).toHaveCSS('cursor', 'pointer')
  await el.hover()
  await page.mouse.down()
  await expect(el).toHaveCSS('text-decoration-line', 'none')
  await page.mouse.move(0, 0)
  await page.mouse.up()
  await expect(el).toHaveCSS('text-decoration-line', 'underline')
  await page.keyboard.press('Shift')
  await el.focus()
  await expect(el).toHaveCSS('outline', `1px solid ${BLACK}`)
})

// Кнопка-іконка: кольори Secondary без рамки; на сірому фоні квадрат білий.
async function expectIconButton(el: Locator, { on, size = 40 }: { on: 'light' | 'grey'; size?: number }) {
  const page = el.page()
  const none = 'rgba(0, 0, 0, 0)'
  const fill = on === 'light' ? 'rgb(229, 229, 227)' : 'rgb(252, 252, 250)'
  const box = (await el.boundingBox())!
  const icon = (await el.locator('svg').boundingBox())!
  expect([box.width, box.height, icon.width, icon.height]).toEqual([size, size, 24, 24])
  await page.mouse.move(0, 0)
  await expect(el).toHaveCSS('background-color', none)
  await expect(el).toHaveCSS('color', BLACK)
  await expect(el).toHaveCSS('cursor', 'pointer')
  await el.hover()
  const canHover = await page.evaluate(() => matchMedia('(hover: hover)').matches)
  await expect(el).toHaveCSS('background-color', canHover ? fill : none)
  await page.mouse.down()
  await expect(el).toHaveCSS('background-color', fill)
  await expect(el).toHaveCSS('color', BLACK)
  await page.mouse.move(0, 0)
  await page.mouse.up()
  await page.keyboard.press('Shift')
  await el.focus()
  await expect(el).toHaveCSS('outline', `1px solid ${BLACK}`)
}

test('icon buttons on white and on grey', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10, [])] })
  await page.goto('/')
  const cal = openCurtain(page)
  const button = (name: string) => cal.getByRole('button', { name, exact: true })
  for (const name of ['Log out', 'Profile', 'Previous month', 'Next month'])
    await expectIconButton(button(name), { on: 'grey' })
  // На телефоні вони стоять тісно, тож зона менша.
  const size = page.viewportSize()!.width < 768 ? 32 : 40
  for (const name of ['Share calendar', 'Calendar settings']) await expectIconButton(button(name), { on: 'grey', size })
  const [share, cog] = [(await button('Share calendar').boundingBox())!, (await button('Calendar settings').boundingBox())!]
  expect(share.x + share.width).toBeLessThanOrEqual(cog.x)
  // Вікно біле й на сірій шторці.
  await button('Share calendar').click()
  await expectIconButton(button('Close'), { on: 'light' })
})

test('icon buttons in a field do not cover its line', async ({ page }) => {
  await mockSupabase(page, { signedIn: true })
  await page.goto('/')
  for (const name of ['Clear date', 'Choose date']) {
    const el = openCurtain(page).getByRole('button', { name })
    await expectIconButton(el, { on: 'grey', size: 32 })
    const box = (await el.boundingBox())!
    const line = await el.evaluate((e) => e.parentElement!.getBoundingClientRect().bottom - 1)
    expect(box.y + box.height).toBeLessThanOrEqual(line)
  }
})
