import { expect, test, type Page } from '@playwright/test'
import { DAY, dayCell, mockSupabase, openCurtain, pack } from './mock-supabase'

// Spec «Composed components», List item: стан видно завжди, пройдене — сіре й з Remove замість Cancel.
// Годинник тестів — 12:00, тож 09:00–10:00 уже пройшло.

const LONG = 'German with Anna on Wednesdays and Fridays'
const s = (from: string, to: string) => ({ date: DAY, status: 'planned' as const, start_time: from, end_time: to })

async function openDay(page: Page) {
  const { requests } = await mockSupabase(page, {
    signedIn: true,
    packs: [pack('Yoga', 10, [s('09:00:00', '10:00:00')]), pack(LONG, 10, [s('18:00:00', '19:00:00')])],
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await expect(openCurtain(page).getByRole('heading', { name: 'All' })).toBeVisible()
  await dayCell(page).click()
  const items = page.locator('div.fixed li')
  await expect(items).toHaveCount(2)
  return { passed: items.nth(0), planned: items.nth(1), requests }
}

test('in «All» a long name never hides the state or the actions', async ({ page }) => {
  const { planned } = await openDay(page)
  const row = (await planned.boundingBox())!
  const time = (await planned.getByText('18:00–19:00').boundingBox())!
  for (const text of ['Planned', 'Edit', 'Cancel']) {
    const el = planned.getByText(text, { exact: true })
    expect(await el.evaluate((e) => e.scrollWidth <= e.clientWidth || getComputedStyle(e).display === 'inline')).toBe(true)
    const box = (await el.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(row.x + row.width - 15.5)
  }
  const name = (await planned.getByText(LONG).boundingBox())!
  expect(name.y).toBeGreaterThanOrEqual(time.y + time.height - 0.5)
  expect(name.x + name.width).toBeLessThan((await planned.getByText('Edit').boundingBox())!.x)
})

test('a passed session is grey and is removed, a planned one is cancelled', async ({ page }) => {
  const { passed, planned, requests } = await openDay(page)
  await expect(passed.getByText('09:00–10:00')).toHaveCSS('color', 'rgb(77, 77, 75)')
  await expect(planned.getByText('18:00–19:00')).toHaveCSS('color', 'rgb(26, 26, 25)')
  await expect(passed.getByRole('button', { name: 'Cancel' })).toHaveCount(0)
  await expect(planned.getByRole('button', { name: 'Remove' })).toHaveCount(0)

  await planned.getByRole('button', { name: 'Cancel' }).click()
  await expect(planned.getByText('Cancel session?')).toBeVisible()
  await passed.getByRole('button', { name: 'Remove' }).click()
  await expect(passed.getByText('Remove session?')).toBeVisible()
  await passed.getByRole('button', { name: 'Yes' }).click()
  await expect.poll(() => requests.filter((r) => r.method === 'DELETE' && r.url.includes('/sessions')).length).toBe(1)
})
