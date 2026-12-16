import { expect, test } from '@playwright/test'
import { mockSupabase, pack, today } from './mock-supabase'

// Календар за посиланням читає список із ключа `sessions` (contracts/get-shared-pack.md).

test('a shared calendar shows its passed and planned sessions', async ({ page }) => {
  const shared = pack('Yoga', 10, [
    { date: today(), status: 'planned', start_time: '18:00:00', end_time: null },
    { date: today(), status: 'done', start_time: '09:00:00', end_time: null },
  ])
  await mockSupabase(page, { shared })
  await page.goto('/?view=11111111-1111-4111-8111-111111111111')
  await expect(page.getByText('View only')).toBeVisible()
  await expect(page.getByText('18:00 Planned')).toBeVisible()
  await expect(page.getByText('09:00 Passed')).toBeVisible()
})

test('a switched-off link still says «This link no longer works.»', async ({ page }) => {
  await mockSupabase(page, { shared: null })
  await page.goto('/?view=11111111-1111-4111-8111-111111111111')
  await expect(page.getByText('This link no longer works.')).toBeVisible()
})
