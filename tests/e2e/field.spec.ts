import { expect, test, type Locator } from '@playwright/test'
import { DAY, dayCell, mockSupabase, openCurtain, pack } from './mock-supabase'

// Spec «Kit by the standards», components.md: одне поле всюди — рамка, висота, кути, чотири стани.

const GRAY_500 = 'rgb(128, 128, 126)'
const GRAY_700 = 'rgb(77, 77, 75)'
const BLACK = 'rgb(26, 26, 25)'
const RED = 'rgb(196, 27, 23)'

const frame = (input: Locator) => input.locator('xpath=..')
const label = (input: Locator, name: string) => input.locator('xpath=ancestor::label').getByText(name, { exact: true })

async function expectBox(input: Locator) {
  expect((await frame(input).boundingBox())!.height).toBe(40)
  await expect(frame(input)).toHaveCSS('border-radius', '2px')
  await expect(frame(input)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)') // фон той, на якому поле стоїть
  await expect(frame(input)).toHaveCSS('border-width', '1px')
}
async function expectColours(input: Locator, name: string, colours: { label: string; value: string; frame: string }) {
  await expect(label(input, name)).toHaveCSS('color', colours.label)
  await expect(input).toHaveCSS('color', colours.value)
  await expect(frame(input)).toHaveCSS('border-color', colours.frame)
}

test('the fields of «+ New»: empty, focused, filled, error', async ({ page }) => {
  await mockSupabase(page, { signedIn: true })
  await page.goto('/')
  const form = openCurtain(page)
  const input = (name: string) => form.getByLabel(name, { exact: !['Currency', 'Paid on'].includes(name) }) // у їхньому підписі є ще текст
  for (const name of ['Price per session', 'Sessions', 'Amount', 'Currency', 'Paid on']) await expectBox(input(name))

  const field = form.getByRole('textbox', { name: /^Name/ })
  await expectBox(field)
  await expect(field).toHaveAttribute('placeholder', 'Enter calendar name')
  expect(await field.evaluate((e) => getComputedStyle(e, '::placeholder').color)).toBe(GRAY_700)
  await expect(label(field, 'Name')).toHaveCSS('color', GRAY_700)
  await expect(frame(field)).toHaveCSS('border-color', GRAY_500)

  await field.fill('Yoga')
  await expectColours(field, 'Name', { label: BLACK, value: BLACK, frame: BLACK })
  await field.blur()
  await expectColours(field, 'Name', { label: GRAY_700, value: BLACK, frame: GRAY_500 })

  // Порожня дата показує свій формат сірим; фокус на іконці поля не робить рамку чорною.
  await form.getByRole('button', { name: 'Clear date' }).click()
  await expectColours(input('Paid on'), 'Paid on', { label: GRAY_700, value: GRAY_700, frame: GRAY_500 })

  await input('Currency').focus()
  await expectColours(input('Currency'), 'Currency', { label: BLACK, value: BLACK, frame: BLACK })
})

test('an error is red, its hint stays grey', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10, [])] })
  await page.goto('/')
  const settings = openCurtain(page).getByTestId('calendar-settings')
  await openCurtain(page).getByRole('button', { name: 'Calendar settings' }).click()
  await settings.getByRole('button', { name: 'Rename' }).click()
  const name = settings.getByLabel('Name')
  await name.fill('')
  await settings.getByRole('button', { name: 'Save name' }).click()
  await expectColours(name, 'Name', { label: RED, value: RED, frame: RED })

  await openCurtain(page).getByRole('button', { name: 'Close settings' }).click()
  await openCurtain(page).getByRole('button', { name: 'Profile', exact: true }).click()
  await openCurtain(page).getByRole('button', { name: 'Change password' }).click()
  const password = openCurtain(page).getByRole('textbox', { name: /^Password/ })
  await password.fill('short')
  await openCurtain(page).getByRole('button', { name: 'Save password' }).click()
  await expectColours(password, 'Password', { label: RED, value: RED, frame: RED })
  await expect(label(password, 'At least 8 characters')).toHaveCSS('color', GRAY_700)
})

test('time: the clock opens the picker, a wrong time turns both fields red', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLInputElement.prototype.showPicker = function () {
      document.title = `picker ${this.type}`
    }
  })
  await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10, [])] })
  await page.goto('/')
  await dayCell(page, DAY).click()
  const popup = page.locator('div.fixed')
  const [from, to] = [popup.getByLabel('From'), popup.getByLabel('To', { exact: true })]
  await expectBox(from)
  await popup.getByRole('button', { name: 'Choose time' }).first().click()
  await expect(page).toHaveTitle('picker time')
  await from.fill('19:00')
  await to.fill('18:00')
  await expectColours(from, 'From', { label: RED, value: RED, frame: RED })
  await expectColours(to, 'To', { label: RED, value: RED, frame: RED })
})
