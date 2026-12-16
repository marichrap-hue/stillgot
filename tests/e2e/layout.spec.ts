import { expect, test, type Locator, type Page } from '@playwright/test'
import { dayCell, mockSupabase, openCurtain, pack } from './mock-supabase'

// Конституція IV: календар уміщається в екран без прокрутки, на комп'ютері й на телефоні.
// Довгі тексти помилок (E12, E14) переносяться і не виходять за межі екрана.

async function noPageScroll(page: Page) {
  const size = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    scrollH: document.documentElement.scrollHeight,
    w: window.innerWidth,
    h: window.innerHeight,
  }))
  expect(size.scrollW).toBeLessThanOrEqual(size.w)
  expect(size.scrollH).toBeLessThanOrEqual(size.h)
}

async function insideScreen(page: Page, el: Locator) {
  const box = await el.boundingBox()
  const w = page.viewportSize()!.width
  expect(box).not.toBeNull()
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(w)
}

test('the month calendar fits the screen with no scroll', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10)] })
  await page.goto('/')
  await expect(dayCell(page)).toBeVisible()
  await noPageScroll(page)
})

test('E14 in the day popover wraps inside the screen; the calendar still has no scroll', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10)] })
  await page.goto('/')
  await dayCell(page).click()
  const times = page.locator('input[type="time"]')
  await times.nth(0).fill('18:00')
  await times.nth(1).fill('17:00')
  const e14 = page.getByText('Are you Benjamin Button, living backwards in time? Sorry, here time only moves forward.')
  await expect(e14).toBeVisible()
  await insideScreen(page, e14)
  await noPageScroll(page)
})

test('E12 under the narrow Sessions field wraps inside the screen', async ({ page }) => {
  await mockSupabase(page, { signedIn: true })
  await page.goto('/')
  const form = openCurtain(page)
  await form.getByLabel('Name').fill('Yoga')
  await form.getByLabel('Price per session').fill('75')
  await form.getByLabel('Sessions', { exact: true }).fill('9.5')
  await form.getByLabel('Amount').fill('712.5')
  await form.getByRole('button', { name: 'Create calendar' }).click()
  const e12 = page.getByText("Sessions must be a whole number — half a session won't count 🙂")
  await expect(e12).toBeVisible()
  await insideScreen(page, e12)
})
