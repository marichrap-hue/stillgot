import { expect, test } from '@playwright/test'
import { mockSupabase, openCurtain, pack, today, todayCell } from './mock-supabase'

// User story 1: оплачене заняття всюди — «session» (spec FR-001, FR-002).

test('«+ New» form says «Price per session» and «Sessions»', async ({ page }) => {
  await mockSupabase(page, { signedIn: true })
  await page.goto('/')
  await expect(openCurtain(page).getByLabel('Price per session')).toBeVisible()
  await expect(openCurtain(page).getByLabel('Sessions', { exact: true })).toBeVisible()
  await expect(page.locator('body')).not.toContainText(/class|lesson/i)
})

test('day popover says «Schedule session» and «Cancel session?»', async ({ page }) => {
  const yoga = pack('Yoga', 10, [{ date: today(), status: 'planned', start_time: '18:00:00', end_time: null }])
  const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga] })
  await page.goto('/')
  await todayCell(page).click()
  await expect(page.getByRole('button', { name: 'Schedule session' })).toBeVisible()
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(page.getByText('Cancel session?')).toBeVisible()
  await expect(page.locator('body')).not.toContainText(/class|lesson/i)
  // Список занять береться з таблиці sessions.
  const urls = requests.map((r) => decodeURIComponent(r.url))
  expect(urls.some((u) => u.includes('/rest/v1/packs') && u.includes('sessions('))).toBe(true)
  expect(urls.some((u) => u.includes('lesson'))).toBe(false)
})

test('a calendar with every session placed says «All paid sessions are scheduled.»', async ({ page }) => {
  const full = pack('Yoga', 2, [
    { date: today(), status: 'planned', start_time: null, end_time: null },
    { date: today(), status: 'planned', start_time: null, end_time: null },
  ])
  await mockSupabase(page, { signedIn: true, packs: [full] })
  await page.goto('/')
  await todayCell(page).click()
  await expect(page.getByText('All paid sessions are scheduled.')).toBeVisible()
})

test('the pencil of a planned day is labelled «Edit session»', async ({ page }) => {
  const yoga = pack('Yoga', 10, [{ date: today(), status: 'planned', start_time: null, end_time: null }])
  await mockSupabase(page, { signedIn: true, packs: [yoga] })
  await page.goto('/')
  await expect(page.locator('[aria-label="Edit session"]')).toHaveCount(1)
  await expect(page.locator('[aria-label*="lesson" i]')).toHaveCount(0)
})

test('Profile → Delete account warns about calendars and sessions', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10)] })
  await page.goto('/')
  await openCurtain(page).getByRole('button', { name: 'Profile', exact: true }).click()
  await openCurtain(page).getByRole('button', { name: 'Delete account' }).first().click()
  await expect(
    page.getByText("All your calendars and sessions are deleted with the account. This can't be undone."),
  ).toBeVisible()
})
