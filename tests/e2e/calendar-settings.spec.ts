import { expect, test, type Locator, type Page } from '@playwright/test'
import { DAY, mockSupabase, openCurtain, pack } from './mock-supabase'

// Фіча «Rename and delete a calendar» (specs/005-rename-delete-calendar/spec.md):
// шестерня календаря відкриває «Calendar settings» з рядками «Rename» і «Delete calendar».

const GENERIC = 'Something went wrong. Try again.'
const WARNING =
  "All sessions of this calendar are deleted with it, and its share link stops working. This can't be undone."

const yoga = () => pack('Yoga', 10, [{ date: DAY, status: 'planned', start_time: '18:00:00', end_time: null }])
const english = () => pack('English', 8)

const cog = (page: Page) => openCurtain(page).getByRole('button', { name: 'Calendar settings' })
const settings = (page: Page) => openCurtain(page).getByTestId('calendar-settings')
// Поле «Name»: під ним може бути текст помилки — він теж усередині підпису, тож шукаємо саме поле.
const nameField = (page: Page) => settings(page).locator('input[type="text"]')

// Число лічильника (Passed / Planned / Not scheduled) у відкритій шторці.
const counter = (scope: Locator, label: string) =>
  scope.locator('span.type-caption', { hasText: new RegExp(`^${label}$`) }).locator('xpath=following-sibling::span')

async function openSettings(page: Page) {
  await cog(page).click()
  await expect(settings(page).getByText('Calendar settings', { exact: true })).toBeVisible()
}

async function openRow(page: Page, row: 'Rename' | 'Delete calendar') {
  await openSettings(page)
  await settings(page).getByRole('button', { name: row, exact: true }).click()
}

// Запити, що змінюють або видаляють календар.
const packWrites = (requests: { method: string; url: string }[], method: 'PATCH' | 'DELETE') =>
  requests.filter((r) => r.method === method && new URL(r.url).pathname === '/rest/v1/packs')

test.describe('popover', () => {
  test('the cog of a calendar opens «Calendar settings» with Rename and Delete calendar', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openSettings(page)
    await expect(settings(page).getByRole('button', { name: 'Rename', exact: true })).toBeVisible()
    await expect(settings(page).getByRole('button', { name: 'Delete calendar', exact: true })).toBeVisible()
    await expect(page.getByText('Coming soon')).toHaveCount(0)
  })

  test('only one row is open at a time', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Rename')
    await expect(nameField(page)).toBeVisible()
    await settings(page).getByRole('button', { name: 'Delete calendar', exact: true }).click()
    await expect(settings(page).getByText(WARNING)).toBeVisible()
    await expect(nameField(page)).toHaveCount(0)
  })

  test('Esc, the Close icon and a click outside close it', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')

    await openSettings(page)
    await page.keyboard.press('Escape')
    await expect(settings(page)).not.toBeVisible()

    await openSettings(page)
    await settings(page).getByRole('button', { name: 'Close settings' }).click()
    await expect(settings(page)).not.toBeVisible()

    await openSettings(page)
    await openCurtain(page).getByRole('heading', { name: 'Yoga' }).click()
    await expect(settings(page)).not.toBeVisible()
  })

  test('«All» has no cog', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga(), english()] })
    await page.goto('/')
    await expect(cog(page)).toBeVisible()
    await page.getByRole('button', { name: 'All', exact: true }).click()
    await expect(openCurtain(page).getByRole('heading', { name: 'All' })).toBeVisible()
    await expect(cog(page)).toHaveCount(0)
  })

  test('the shared page has no cog', async ({ page }) => {
    await mockSupabase(page, { shared: yoga() })
    await page.goto('/?view=11111111-1111-4111-8111-111111111111')
    await expect(page.getByText('View only')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Calendar settings' })).toHaveCount(0)
  })
})

test.describe('rename', () => {
  test('saving a new name changes only the name; sessions and counters stay', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Rename')
    await expect(nameField(page)).toHaveValue('Yoga')
    await nameField(page).fill('Yoga with Anna')
    await settings(page).getByRole('button', { name: 'Save name' }).click()

    await expect(settings(page).getByText('Name saved.')).toBeVisible()
    await expect(openCurtain(page).getByRole('heading', { name: 'Yoga with Anna' })).toBeVisible()
    // Смужка відкритої шторки прихована від читалок, але назва на ній теж нова.
    await expect(page.getByRole('button', { name: 'Yoga with Anna', exact: true, includeHidden: true })).toHaveCount(1)
    await expect(counter(openCurtain(page), 'Planned')).toHaveText('1')
    await expect(counter(openCurtain(page), 'Not scheduled')).toHaveText('9')

    const patches = packWrites(requests, 'PATCH')
    expect(patches).toHaveLength(1)
    expect(new URL(patches[0].url).searchParams.get('id')).toBe('eq.pack-yoga')
    expect(JSON.parse(patches[0].body ?? '')).toEqual({ name: 'Yoga with Anna' })
  })

  test('the name is trimmed', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Rename')
    await nameField(page).fill('  Yoga with Anna  ')
    await settings(page).getByRole('button', { name: 'Save name' }).click()
    await expect(settings(page).getByText('Name saved.')).toBeVisible()
    expect(JSON.parse(packWrites(requests, 'PATCH')[0].body ?? '')).toEqual({ name: 'Yoga with Anna' })
  })

  test('E8: only spaces — the friendly question under Name, nothing sent', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Rename')
    await nameField(page).fill('   ')
    await settings(page).getByRole('button', { name: 'Save name' }).click()
    await expect(settings(page).getByText('What shall we call this calendar?')).toBeVisible()
    await expect(nameField(page)).toHaveAttribute('aria-invalid', 'true')
    expect(packWrites(requests, 'PATCH')).toHaveLength(0)
  })

  test('E8: an empty field — the same question, nothing sent', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Rename')
    await nameField(page).fill('')
    await settings(page).getByRole('button', { name: 'Save name' }).click()
    await expect(settings(page).getByText('What shall we call this calendar?')).toBeVisible()
    expect(packWrites(requests, 'PATCH')).toHaveLength(0)
  })

  test('E9: the name of another calendar in any case — nothing sent', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga(), english()] })
    await page.goto('/')
    await page.getByRole('button', { name: 'Yoga', exact: true }).click()
    await openRow(page, 'Rename')
    await nameField(page).fill('english')
    await settings(page).getByRole('button', { name: 'Save name' }).click()
    await expect(
      settings(page).getByText('Oh, trying to make a duplicate? This calendar already exists.'),
    ).toBeVisible()
    expect(packWrites(requests, 'PATCH')).toHaveLength(0)
  })

  test('the same name with another case is saved', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Rename')
    await nameField(page).fill('yoga')
    await settings(page).getByRole('button', { name: 'Save name' }).click()
    await expect(settings(page).getByText('Name saved.')).toBeVisible()
    await expect(openCurtain(page).getByRole('heading', { name: 'yoga', exact: true })).toBeVisible()
    expect(JSON.parse(packWrites(requests, 'PATCH')[0].body ?? '')).toEqual({ name: 'yoga' })
  })

  test('a server error shows the generic text above Save name; the field is not red', async ({ page }) => {
    const { fail } = await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await fail('/rest/v1/packs', 500, { message: 'boom' }, 'PATCH')
    await page.goto('/')
    await openRow(page, 'Rename')
    await nameField(page).fill('Yoga with Anna')
    await settings(page).getByRole('button', { name: 'Save name' }).click()
    await expect(settings(page).getByText(GENERIC)).toBeVisible()
    await expect(settings(page).getByText('boom')).toHaveCount(0)
    await expect(nameField(page)).toHaveAttribute('aria-invalid', 'false')
    await expect(settings(page).getByText('Name saved.')).toHaveCount(0)
    await expect(openCurtain(page).getByRole('heading', { name: 'Yoga' })).toBeVisible()
  })

  test('«All» shows the new name on the sessions of that calendar', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga(), english()] })
    await page.goto('/')
    await page.getByRole('button', { name: 'Yoga', exact: true }).click()
    await openRow(page, 'Rename')
    await nameField(page).fill('Yoga with Anna')
    await settings(page).getByRole('button', { name: 'Save name' }).click()
    await expect(settings(page).getByText('Name saved.')).toBeVisible()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'All', exact: true }).click()
    await expect(openCurtain(page).getByText('18:00 Yoga with Anna')).toBeVisible()
  })

  test('the share link keeps working and shows the new name', async ({ page }) => {
    const shared = { ...yoga(), share_token: '11111111-1111-4111-8111-111111111111' }
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [shared], shared: { ...shared, name: 'Yoga with Anna' } })
    await page.goto('/')
    await openRow(page, 'Rename')
    await nameField(page).fill('Yoga with Anna')
    await settings(page).getByRole('button', { name: 'Save name' }).click()
    await expect(settings(page).getByText('Name saved.')).toBeVisible()
    // Змінено лише назву — посилання (share_token) те саме.
    expect(Object.keys(JSON.parse(packWrites(requests, 'PATCH')[0].body ?? ''))).toEqual(['name'])
    await page.goto('/?view=11111111-1111-4111-8111-111111111111')
    await expect(page.getByRole('heading', { name: 'Yoga with Anna' })).toBeVisible()
  })
})

test.describe('delete', () => {
  test('the row shows the warning and a Delete calendar button; nothing is deleted yet', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Delete calendar')
    await expect(settings(page).getByText(WARNING)).toBeVisible()
    await expect(settings(page).getByRole('button', { name: 'Delete calendar', exact: true })).toHaveCount(2)
    await expect(settings(page).getByRole('button', { name: 'Delete for good' })).toHaveCount(0)
    expect(packWrites(requests, 'DELETE')).toHaveLength(0)
  })

  test('Cancel goes back; closing the popover deletes nothing', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Delete calendar')
    await settings(page).getByRole('button', { name: 'Delete calendar', exact: true }).last().click()
    await expect(settings(page).getByRole('button', { name: 'Delete for good' })).toBeVisible()
    await settings(page).getByRole('button', { name: 'Cancel' }).click()
    await expect(settings(page).getByRole('button', { name: 'Delete for good' })).toHaveCount(0)
    await expect(settings(page).getByText(WARNING)).toBeVisible()

    await settings(page).getByRole('button', { name: 'Delete calendar', exact: true }).last().click()
    await page.keyboard.press('Escape')
    await expect(settings(page)).not.toBeVisible()
    await expect(openCurtain(page).getByRole('heading', { name: 'Yoga' })).toBeVisible()
    expect(packWrites(requests, 'DELETE')).toHaveLength(0)
  })

  test('Delete for good removes the calendar; with one left, «All» goes and that one opens', async ({ page }) => {
    const { requests } = await mockSupabase(page, { signedIn: true, packs: [yoga(), english()] })
    await page.goto('/')
    await page.getByRole('button', { name: 'Yoga', exact: true }).click()
    await expect(openCurtain(page).getByRole('heading', { name: 'Yoga' })).toBeVisible()
    await openRow(page, 'Delete calendar')
    await settings(page).getByRole('button', { name: 'Delete calendar', exact: true }).last().click()
    await settings(page).getByRole('button', { name: 'Delete for good' }).click()

    await expect(openCurtain(page).getByRole('heading', { name: 'English' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Yoga', exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'All', exact: true })).toHaveCount(0)
    const deletes = packWrites(requests, 'DELETE')
    expect(deletes).toHaveLength(1)
    expect(new URL(deletes[0].url).searchParams.get('id')).toBe('eq.pack-yoga')
  })

  test('deleting the only calendar opens «+ New»', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Delete calendar')
    await settings(page).getByRole('button', { name: 'Delete calendar', exact: true }).last().click()
    await settings(page).getByRole('button', { name: 'Delete for good' }).click()
    await expect(openCurtain(page).getByRole('heading', { name: 'New calendar' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Yoga', exact: true })).toHaveCount(0)
  })

  test('a server error shows the generic text; the calendar stays', async ({ page }) => {
    const { fail } = await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await fail('/rest/v1/packs', 500, { message: 'boom' }, 'DELETE')
    await page.goto('/')
    await openRow(page, 'Delete calendar')
    await settings(page).getByRole('button', { name: 'Delete calendar', exact: true }).last().click()
    await settings(page).getByRole('button', { name: 'Delete for good' }).click()
    await expect(settings(page).getByText(GENERIC)).toBeVisible()
    await expect(settings(page).getByText('boom')).toHaveCount(0)
    await expect(openCurtain(page).getByRole('heading', { name: 'Yoga' })).toBeVisible()
  })

  test('the first step of Delete calendar and of Delete account is the same black button', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Delete calendar')
    const calendarButton = settings(page).getByRole('button', { name: 'Delete calendar', exact: true }).last()
    await expect(calendarButton).toHaveClass(/bg-surface-inverse/)
    const calendarClass = await calendarButton.getAttribute('class')
    await page.keyboard.press('Escape')

    await openCurtain(page).getByRole('button', { name: 'Profile', exact: true }).click()
    await openCurtain(page).getByRole('button', { name: 'Delete account' }).first().click()
    const accountButton = openCurtain(page).getByRole('button', { name: 'Delete account' }).last()
    await expect(accountButton).toHaveClass(/bg-surface-inverse/)
    expect(await accountButton.getAttribute('class')).toBe(calendarClass)
  })
})

test.describe('phone and keyboard', () => {
  test('the popover fits the screen; the page does not scroll', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await openRow(page, 'Delete calendar')
    await settings(page).getByRole('button', { name: 'Delete calendar', exact: true }).last().click()
    const box = await settings(page).boundingBox()
    const width = page.viewportSize()?.width ?? 0
    expect(box).not.toBeNull()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    // Допуск — пів пікселя на округлення.
    expect(box!.x + box!.width).toBeLessThanOrEqual(width + 0.5)
    const scroll = await page.evaluate(() => ({
      x: document.documentElement.scrollWidth - window.innerWidth,
      y: document.documentElement.scrollHeight - window.innerHeight,
    }))
    expect(scroll).toEqual({ x: 0, y: 0 })
  })

  test('the cog, rows, field and buttons are reachable by keyboard', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [yoga()] })
    await page.goto('/')
    await cog(page).focus()
    await page.keyboard.press('Enter')
    await expect(settings(page)).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(settings(page).getByRole('button', { name: 'Close settings' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(settings(page).getByRole('button', { name: 'Rename', exact: true })).toBeFocused()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    await expect(nameField(page)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(settings(page).getByRole('button', { name: 'Save name' })).toBeFocused()
  })
})
