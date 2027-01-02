import { expect, test, type Page } from '@playwright/test'
import { mockSupabase, openCurtain, pack } from './mock-supabase'

// Spec «Composed components», Calendar header: стрілки не рухаються, «Month» відкриває вибір вигляду.

async function open(page: Page) {
  await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10)] })
  await page.goto('/')
  await expect(openCurtain(page).getByRole('heading', { name: 'Yoga' })).toBeVisible()
  return openCurtain(page).getByRole('button', { name: 'Month', exact: true })
}

test('on desktop the arrows stand still in every month', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 768, 'the phone is redesigned separately')
  await open(page)
  const next = openCurtain(page).getByRole('button', { name: 'Next month' })
  const x = (await next.boundingBox())!.x
  for (let i = 0; i < 14; i++) {
    await next.click()
    expect((await next.boundingBox())!.x).toBe(x)
  }
})

test('«Month» opens the views: Month is chosen, Week is coming soon', async ({ page }) => {
  const button = await open(page)
  await button.click()
  const month = page.getByRole('menuitemradio', { name: 'Month' })
  const week = page.getByRole('menuitemradio', { name: 'Week' })
  await expect(month).toBeChecked()
  await expect(month).toHaveCSS('background-color', 'rgb(26, 26, 25)')
  await expect(week).toBeDisabled()
  await expect(week).toContainText('Coming soon')
  const box = (await page.getByRole('menu').boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width)

  await week.click({ force: true })
  await expect(month).toBeVisible()
  await month.click()
  await expect(page.getByRole('menu')).toHaveCount(0)

  await button.click()
  await page.mouse.click(5, page.viewportSize()!.height - 5)
  await expect(page.getByRole('menu')).toHaveCount(0)
})

test('the views work from the keyboard', async ({ page }) => {
  const button = await open(page)
  await button.focus()
  await page.keyboard.press('Enter')
  const month = page.getByRole('menuitemradio', { name: 'Month' })
  await expect(month).toBeFocused()
  await expect(month).toHaveCSS('outline', '1px solid rgb(252, 252, 250)')
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('menuitemradio', { name: 'Week' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await expect(button).toBeFocused()
})

test('a shared calendar has the views too, without Share and settings', async ({ page }) => {
  await mockSupabase(page, { shared: pack('Yoga', 10) })
  await page.goto('/?view=token')
  await expect(page.getByRole('button', { name: 'Month', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Share calendar' })).toHaveCount(0)
})

test('on the phone the month is short and the whole row fits the screen in every month', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'on desktop the name is full')
  await open(page)
  await expect(page.getByText('Dec 2026', { exact: true })).toBeVisible()
  await expect(page.getByText('December 2026', { exact: true })).toBeHidden()
  for (const width of [375, 360]) {
    await page.setViewportSize({ width, height: 812 })
    const settings = page.getByRole('button', { name: 'Calendar settings' })
    for (let i = 0; i < 12; i++) {
      const box = (await settings.boundingBox())!
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      await page.getByRole('button', { name: 'Next month' }).click()
    }
  }
  // Вікно Share не виходить за екран у жодному місяці.
  await page.getByRole('button', { name: 'Share calendar' }).click()
  const share = page.getByText('Share for viewing').locator('xpath=../..')
  const box = (await share.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(360)
})
