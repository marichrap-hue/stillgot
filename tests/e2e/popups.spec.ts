import { expect, test, type Locator, type Page } from '@playwright/test'
import { DAY, dayCell, mockSupabase, openCurtain, pack } from './mock-supabase'

// Spec «Kit by the standards»: одне правило відступів для всіх спливаючих вікон.

const LINE = 1
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true })
const planned = { date: DAY, status: 'planned' as const, start_time: '18:00:00', end_time: '19:00:00' }
const yoga = () => ({ ...pack('Yoga', 10, [planned]), share_token: '11111111-1111-4111-8111-111111111111' })

async function box(el: Locator) {
  const b = (await el.boundingBox())!
  return { left: b.x, right: b.x + b.width, top: b.y, bottom: b.y + b.height }
}
const near = (actual: number, expected: number) => expect(Math.abs(actual - expected)).toBeLessThan(0.6)

// Верхній рядок: 16 по боках, 12 зверху і знизу; увесь вміст — 16 від країв; вікно вміщується в екран.
async function expectHeader(popup: Locator, close: string, page: Page) {
  await expect(popup).toBeVisible()
  // Вікно могло змінити розмір і ще стає на місце: чекаємо, доки двічі поспіль стоїть там само.
  let last = ''
  await expect
    .poll(async () => {
      const now = JSON.stringify(await popup.boundingBox())
      const still = now === last
      last = now
      return still
    })
    .toBe(true)
  // Міряємо від самої іконки: зона натискання довкола неї місця не займає.
  const [outer, cross] = [await box(popup), await box(button(popup, close).locator('svg'))]
  near(outer.right - LINE - cross.right, 16)
  near(cross.top - outer.top - LINE, 12)
  const row = await box(button(popup, close).locator('xpath=..'))
  near(row.bottom - cross.bottom, 12)
  expect(outer.left).toBeGreaterThanOrEqual(0)
  expect(outer.bottom).toBeLessThanOrEqual(page.viewportSize()!.height)
}
async function expectEdges(popup: Locator, bar: Locator) {
  const [outer, b] = [await box(popup), await box(bar)]
  near(b.left - outer.left - LINE, 16)
  near(outer.right - LINE - b.right, 16)
}
const gap = async (above: Locator, below: Locator) => (await box(below)).top - (await box(above)).bottom
const field = (scope: Locator, label: string) => scope.getByLabel(label).locator('xpath=ancestor::label')

test('the day popup', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [yoga()] })
  await page.goto('/')
  await dayCell(page).click()
  const popup = page.locator('div.fixed')
  await expectHeader(popup, 'Close', page)
  const bar = button(popup, 'Schedule session')
  await expectEdges(popup, bar)
  near((await box(popup)).bottom - LINE - (await box(bar)).bottom, 16)
  near(await gap(field(popup, 'From'), bar), 24)
  near((await box(field(popup, 'To'))).left - (await box(field(popup, 'From'))).right, 24)

  await button(popup, 'Edit').click()
  const item = popup.locator('li')
  await expectHeader(popup, 'Close', page)
  near(await gap(field(item, 'From'), button(item, 'Save time')), 24)
  near((await box(field(item, 'To'))).left - (await box(field(item, 'From'))).right, 24)
  near((await box(item)).bottom - (await box(button(item, 'Save time'))).bottom, 16)
})

test('Share', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [yoga()] })
  await page.goto('/')
  const cal = openCurtain(page)
  await button(cal, 'Share calendar').click()
  const popup = cal.locator('div.w-80')
  await expectHeader(popup, 'Close', page)
  await expectEdges(popup, button(popup, 'Copy link'))
  near(await gap(popup.getByLabel('Link').locator('xpath=..'), button(popup, 'Copy link')), 24)
  near(await gap(button(popup, 'Copy link'), button(popup, 'Stop sharing')), 16)
  near((await box(popup)).bottom - LINE - (await box(button(popup, 'Stop sharing'))).bottom, 16)
})

test('Profile and Calendar settings', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [yoga()] })
  await page.goto('/')
  const cal = openCurtain(page)
  const settings = cal.getByTestId('calendar-settings')
  await button(cal, 'Calendar settings').click()
  await expect(settings).toHaveCSS('translate', '0px')
  await expectHeader(settings, 'Close settings', page)
  const profile = button(cal, 'Close profile').locator('xpath=../..')

  // Відкритий рядок: вміст на 16 нижче за рядок і на 16 вище за наступну лінію.
  const opened = async (popup: Locator, row: string, label: string, save: string) => {
    const title = popup.getByRole('button', { name: row }).first()
    await title.click()
    await expectEdges(popup, button(popup, save).last())
    near(await gap(title, field(popup, label)), 16)
    near(await gap(field(popup, label), button(popup, save).last()), 24)
    near((await box(title.locator('xpath=..'))).bottom - (await box(button(popup, save).last())).bottom, 16)
  }
  await opened(settings, 'Rename', 'Name', 'Save name')
  await settings.getByRole('button', { name: 'Delete calendar' }).first().click()
  near(await gap(settings.locator('p'), button(settings, 'Delete calendar').last()), 16)
  await button(settings, 'Close settings').click()

  await button(cal, 'Profile').click()
  await expect(profile).toHaveCSS('translate', '0px')
  await expectHeader(profile, 'Close profile', page)
  await opened(profile, 'Change email', 'New email', 'Change email')
  await opened(profile, 'Default currency', 'Default currency', 'Save currency')
  await profile.getByRole('button', { name: 'Delete account' }).first().click()
  near(await gap(profile.locator('p'), button(profile, 'Delete account').last()), 16)
})

test('the dialog', async ({ page }) => {
  await mockSupabase(page, { signedIn: true })
  await page.goto('/')
  const form = openCurtain(page)
  await form.getByLabel('Price per session').fill('80')
  await form.getByLabel('Amount', { exact: true }).fill('750')
  await form.getByLabel('Amount', { exact: true }).press('Tab')
  const dialog = page.getByRole('dialog')
  await expectHeader(dialog, 'Close', page)
  await expectEdges(dialog, button(dialog, 'Apply'))
  near(await gap(dialog.locator('fieldset'), button(dialog, 'Apply')), 24)
  near((await box(dialog)).bottom - LINE - (await box(button(dialog, 'Apply'))).bottom, 16)
})

// Список — такий самий заввишки, як інші поля: лінії під Amount і Currency на одній висоті.
test('the list is as high as a field', async ({ page }) => {
  await mockSupabase(page, { signedIn: true })
  await page.goto('/')
  const form = openCurtain(page)
  // Обидва поля міряємо в ту саму мить: шторка ще може ставати на місце.
  const sides = await form.evaluate((el) =>
    ['input[inputmode=decimal]', 'select'].map((css) => {
      const b = [...el.querySelectorAll(css)].at(-1)!.parentElement!.getBoundingClientRect()
      return [b.top, b.bottom]
    }),
  )
  near(sides[1][0], sides[0][0])
  near(sides[1][1], sides[0][1])
})
