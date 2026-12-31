import { expect, test, type Page } from '@playwright/test'
import { mockSupabase, openCurtain } from './mock-supabase'

// Спец «Amount, sessions and price»: форма «+ New» рахує третє число, коли людина виходить з поля,
// і відкриває вікно «Sessions don't divide evenly», коли занять виходить дріб.

const form = (page: Page) => openCurtain(page)
const amount = (page: Page) => form(page).getByLabel('Amount', { exact: true })
const price = (page: Page) => form(page).getByLabel('Price per session', { exact: true })
const sessions = (page: Page) => form(page).getByLabel('Sessions', { exact: true })
const dialog = (page: Page) => page.getByRole('dialog', { name: "Sessions don't divide evenly" })
// Поля вікна за порядком: з помилкою текст помилки входить у підпис, тож шукаємо не за підписом.
// Порядок як у формі «+ New»: ціна, заняття, сума.
const INPUTS = ['Price per session', 'Sessions', 'Amount']
const inDialog = (page: Page, label: string) => dialog(page).locator('input[inputmode]').nth(INPUTS.indexOf(label))
const keepAmount = (page: Page) => dialog(page).getByRole('radio', { name: /^Keep amount/ })
const keepPrice = (page: Page) => dialog(page).getByRole('radio', { name: /^Keep price/ })
const apply = (page: Page) => dialog(page).getByRole('button', { name: 'Apply' })

// Ввести й вийти з поля клавішею Tab.
async function enter(page: Page, field: ReturnType<typeof amount>, value: string) {
  await field.fill(value)
  await field.press('Tab')
}

async function numbers(page: Page) {
  return [await amount(page).inputValue(), await sessions(page).inputValue(), await price(page).inputValue()]
}

async function openDialog(page: Page) {
  await enter(page, amount(page), '750')
  await enter(page, price(page), '80')
  await expect(dialog(page)).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await mockSupabase(page, { signedIn: true })
  await page.goto('/')
})

test.describe('the third number (US1)', () => {
  test('any two give the third after leaving the field', async ({ page }) => {
    await enter(page, amount(page), '750')
    await sessions(page).fill('10')
    await expect(price(page)).toHaveValue('') // пока набирає — нічого
    await sessions(page).press('Tab')
    expect(await numbers(page)).toEqual(['750', '10', '75'])
  })

  test('750 for 7 sessions → 107.14, no dialog', async ({ page }) => {
    await enter(page, amount(page), '750')
    await enter(page, sessions(page), '7')
    await expect(price(page)).toHaveValue('107.14')
    await expect(dialog(page)).toBeHidden()
  })

  test('price and sessions → amount; amount and price → sessions', async ({ page }) => {
    await enter(page, price(page), '75')
    await enter(page, sessions(page), '10')
    await expect(amount(page)).toHaveValue('750')
    await page.reload()
    await enter(page, amount(page), '750')
    await enter(page, price(page), '75')
    await expect(sessions(page)).toHaveValue('10')
  })

  test('«Create calendar» saves sessions and amount as before', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await form(page).getByLabel('Name').fill('Yoga')
    await enter(page, amount(page), '750')
    await sessions(page).fill('10')
    await form(page).getByRole('button', { name: 'Create calendar' }).click()
    await expect
      .poll(() => requests.find((r) => r.method === 'POST' && r.url.includes('/rest/v1/packs'))?.body)
      .toBeTruthy()
    const body = JSON.parse(requests.find((r) => r.method === 'POST' && r.url.includes('/rest/v1/packs'))!.body!)
    expect(body).toMatchObject({ name: 'Yoga', total: 10, amount: 750 })
    expect(body).not.toHaveProperty('price')
  })
})

test.describe('changing keeps the amount (US2)', () => {
  test.beforeEach(async ({ page }) => {
    await enter(page, amount(page), '750')
    await enter(page, sessions(page), '10')
  })

  test('Sessions 12 → Price 62.5', async ({ page }) => {
    await enter(page, sessions(page), '12')
    expect(await numbers(page)).toEqual(['750', '12', '62.5'])
  })

  test('Price 50 → Sessions 15', async ({ page }) => {
    await enter(page, price(page), '50')
    expect(await numbers(page)).toEqual(['750', '15', '50'])
  })

  test('Amount 900 → Sessions 12, Price stays', async ({ page }) => {
    await enter(page, amount(page), '900')
    expect(await numbers(page)).toEqual(['900', '12', '75'])
  })

  test('Price 80 → the dialog (US3 6)', async ({ page }) => {
    await enter(page, price(page), '80')
    await expect(dialog(page)).toBeVisible()
  })
})

test.describe('the dialog (US3)', () => {
  test('opens with the question, the numbers and «Keep amount» chosen', async ({ page }) => {
    await openDialog(page)
    await expect(dialog(page)).toContainText(
      "Sadly, maths isn't on your side: 750 ÷ 80 = 9.375 sessions. We rounded to 9. Keep it, or enter your own?",
    )
    await expect(inDialog(page, 'Price per session')).toHaveValue('80')
    await expect(inDialog(page, 'Amount')).toHaveValue('750')
    await expect(inDialog(page, 'Sessions')).toHaveValue('9')
    await expect(keepAmount(page)).toBeChecked()
    await expect(dialog(page)).toContainText('price becomes 83.33')
    await expect(dialog(page)).toContainText('amount becomes 720')
  })

  test('the fields stand in the order of the form, also for Tab', async ({ page }) => {
    // Підписи числових полів форми, у тому порядку, в якому вони стоять у ній.
    const inForm = await form(page).locator('label:has(input[inputmode]) > span:first-child').allTextContents()
    expect(inForm).toEqual(INPUTS)
    await openDialog(page)
    const fields = dialog(page).locator('label:has(input[inputmode])')
    expect(await fields.locator('> span:first-child').allTextContents()).toEqual(inForm)
    await expect(fields.nth(0).locator('input')).toBeFocused()
    for (const i of [1, 2]) {
      await page.keyboard.press('Tab')
      await expect(fields.nth(i).locator('input')).toBeFocused()
    }
  })

  test('results follow the inputs', async ({ page }) => {
    await openDialog(page)
    await inDialog(page, 'Sessions').fill('10')
    await expect(dialog(page)).toContainText('price becomes 75')
    await expect(dialog(page)).toContainText('amount becomes 800')
  })

  test('Apply with «Keep amount» → 750 / 9 / 83.33', async ({ page }) => {
    await openDialog(page)
    await apply(page).click()
    await expect(dialog(page)).toBeHidden()
    expect(await numbers(page)).toEqual(['750', '9', '83.33'])
  })

  test('Apply with «Keep price» → 720 / 9 / 80', async ({ page }) => {
    await openDialog(page)
    await dialog(page).locator('label', { hasText: 'Keep price' }).click()
    await expect(keepPrice(page)).toBeChecked()
    await apply(page).click()
    expect(await numbers(page)).toEqual(['720', '9', '80'])
  })

  test('Close and Esc keep only the field filled first', async ({ page }) => {
    await openDialog(page)
    await dialog(page).getByRole('button', { name: 'Close' }).click()
    await expect(dialog(page)).toBeHidden()
    expect(await numbers(page)).toEqual(['750', '', ''])
    await enter(page, price(page), '80')
    await page.keyboard.press('Escape')
    await expect(dialog(page)).toBeHidden()
    expect(await numbers(page)).toEqual(['750', '', ''])
  })

  test('an invalid input: its error, «—» and a disabled Apply', async ({ page }) => {
    await openDialog(page)
    await inDialog(page, 'Sessions').fill('9.5')
    await expect(dialog(page)).toContainText("Sessions must be a whole number — half a session won't count 🙂")
    await expect(dialog(page)).toContainText('price becomes —')
    await expect(apply(page)).toBeDisabled()
    await inDialog(page, 'Sessions').fill('9')
    await inDialog(page, 'Amount').fill('0')
    await expect(dialog(page)).toContainText('How much did you pay for the pack?')
    await expect(apply(page)).toBeDisabled()
    await inDialog(page, 'Amount').fill('750')
    await inDialog(page, 'Price per session').fill('')
    await expect(dialog(page)).toContainText('How much is one session?')
  })

  test('matching numbers hide the choice; Apply takes them', async ({ page }) => {
    await openDialog(page)
    await inDialog(page, 'Price per session').fill('75')
    await inDialog(page, 'Sessions').fill('10')
    await expect(keepAmount(page)).toHaveCount(0)
    await apply(page).click()
    expect(await numbers(page)).toEqual(['750', '10', '75'])
  })

  test('the form behind cannot be used while it is open', async ({ page }) => {
    await openDialog(page)
    await form(page)
      .getByLabel('Name')
      .click({ timeout: 1000, trial: true })
      .then(
        () => {
          throw new Error('the form behind is clickable')
        },
        () => {},
      )
  })

  test('fits the screen', async ({ page }) => {
    await openDialog(page)
    const box = (await dialog(page).boundingBox())!
    const view = page.viewportSize()!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(view.width + 0.5)
    expect(box.y + box.height).toBeLessThanOrEqual(view.height + 0.5)
  })
})

test.describe('keyboard and screen reader (US4)', () => {
  test('focus moves in, the question describes the dialog', async ({ page }) => {
    await openDialog(page)
    await expect(inDialog(page, 'Price per session')).toBeFocused()
    await expect(dialog(page)).toHaveAccessibleDescription(/Sadly, maths isn't on your side/)
  })

  test('Tab stays inside', async ({ page }) => {
    await openDialog(page)
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab')
      expect(await dialog(page).evaluate((d) => d.contains(document.activeElement))).toBe(true)
    }
  })

  test('arrow keys switch the choice; options have their full text', async ({ page }) => {
    await openDialog(page)
    await expect(keepAmount(page)).toHaveAccessibleName('Keep amount 750 — price becomes 83.33')
    await expect(keepPrice(page)).toHaveAccessibleName('Keep price 80 — amount becomes 720')
    await keepAmount(page).focus()
    await page.keyboard.press('ArrowDown')
    await expect(keepPrice(page)).toBeChecked()
  })

  test('after closing, focus is back on the field left', async ({ page }) => {
    await openDialog(page)
    await page.keyboard.press('Escape')
    await expect(price(page)).toBeFocused()
    await enter(page, price(page), '80')
    await apply(page).click()
    await expect(price(page)).toBeFocused()
  })
})
