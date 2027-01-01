import { expect, test } from '@playwright/test'
import { DAY, dayCell, mockSupabase, openCurtain, pack } from './mock-supabase'

// Spec «Simple components»: день відповідає на курсор і клавіатуру, час на телефоні видно повністю.

const PAST = '2026-12-09'
const EMPTY = '2026-12-11'
const at = (date: string) => ({ date, status: 'planned' as const, start_time: '18:00:00', end_time: '19:00:00' })
const yoga = () => pack('Yoga', 10, [at(PAST), at(DAY)])

test('focus from the keyboard is seen on every kind of day', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [yoga()] })
  await page.goto('/')
  await expect(openCurtain(page).getByRole('heading', { name: 'Yoga' })).toBeVisible()
  await page.keyboard.press('Tab')
  for (const [date, colour] of [[EMPTY, 'rgb(26, 26, 25)'], [PAST, 'rgb(26, 26, 25)'], [DAY, 'rgb(252, 252, 250)']]) {
    await dayCell(page, date).focus()
    await expect(dayCell(page, date)).toHaveCSS('outline', `1px solid ${colour}`)
  }
})

test('the whole time of a session is seen in the day, and a screen reader hears its state', async ({ page }) => {
  await mockSupabase(page, { signedIn: true, packs: [yoga()] })
  await page.goto('/')
  for (const [date, state] of [[PAST, 'Passed'], [DAY, 'Planned']]) {
    const time = dayCell(page, date).getByText('18:00', { exact: true })
    await expect(time).toBeVisible()
    const cut = await time.evaluate((e) => e.getBoundingClientRect().right - e.parentElement!.getBoundingClientRect().right)
    expect(cut).toBeLessThanOrEqual(0.5)
    await expect(dayCell(page, date)).toHaveAccessibleName(new RegExp(`18:00 ${state}`))
  }
})

test('a shared calendar does not react to the pointer', async ({ page }) => {
  await mockSupabase(page, { shared: yoga() })
  await page.goto('/?view=token')
  const day = page.getByRole('button').filter({ hasText: '18:00' }).first()
  await expect(day).toBeDisabled()
  await expect(day).not.toHaveCSS('cursor', 'pointer')
})

test('more sessions than fit: whole lines and how many more, never squeezed', async ({ page }) => {
  const phone = page.viewportSize()!.width < 768
  const s = (date: string, time: string | null) => ({ ...at(date), start_time: time, end_time: null })
  const times = ['18:00:00', '08:00:00', '12:00:00', '10:00:00']
  await mockSupabase(page, {
    signedIn: true,
    packs: [pack('Yoga', 20, [...times.map((x) => s('2026-12-21', x)), s('2026-12-22', null), s('2026-12-22', null), s('2026-12-23', '09:00:00'), s('2026-12-23', '18:00:00')])],
  })
  await page.goto('/')
  const busy = dayCell(page, '2026-12-21')
  const lines = (date: string) =>
    dayCell(page, date).evaluate((b) => {
      const end = b.getBoundingClientRect().bottom
      return [...b.querySelectorAll('[data-sessions] > :not(.sr-only)')].map((e) => {
        const r = e.getBoundingClientRect()
        return { text: (e as HTMLElement).innerText.trim(), whole: r.height >= 20 && r.bottom <= end }
      })
    })
  await expect(busy).toContainText('08:00')
  const more = phone ? '+3' : '+3 more'
  await expect.poll(async () => (await lines('2026-12-21')).at(-1)).toEqual({ text: more, whole: true })
  const seen = await lines('2026-12-21')
  expect(seen).toHaveLength(2)
  expect(seen[0].text).toMatch(/^08:00/)
  expect((await lines('2026-12-23')).map((l) => l.whole)).toEqual([true, true])
  if (phone) expect(await lines('2026-12-22')).toEqual([{ text: '×2', whole: true }])
  // Екранний диктор чує всі чотири, вікно дня показує всі чотири.
  await expect(busy).toHaveAccessibleName(/08:00.*10:00.*12:00.*18:00/)
  await busy.click()
  await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toHaveCount(4)
  await page.keyboard.press('Escape')
  // Низьке вікно: місця на один рядок.
  await page.setViewportSize({ width: page.viewportSize()!.width, height: phone ? 720 : 660 })
  await expect.poll(() => lines('2026-12-21')).toEqual([{ text: '×4', whole: true }])
  // Ще нижче: місця немає зовсім — лише колір, а не обрізаний текст.
  await page.setViewportSize({ width: page.viewportSize()!.width, height: phone ? 640 : 560 })
  await expect.poll(() => lines('2026-12-21')).toEqual([])
})

test('on the phone «All» with two calendars shows the time and how many more', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'the phone only')
  const day = '2026-12-21'
  await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 20, [at(day), at(day), at(day)]), pack('Piano', 20, [at(day)])] })
  await page.goto('/')
  await page.getByRole('button', { name: 'All', exact: true }).first().click()
  await expect(openCurtain(page).getByRole('heading', { name: 'All' })).toBeVisible()
  await expect(dayCell(page, day).getByText('+3', { exact: true })).toBeVisible()
  await expect(dayCell(page, day).getByText('18:00').first()).toBeVisible()
})
