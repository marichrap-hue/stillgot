import { expect, test, type Page } from '@playwright/test'
import { dayCell, mockSupabase, openCurtain, pack } from './mock-supabase'

// User story 2: дружні помилки на своїх місцях; помилки сервера — один текст, без технічного
// (spec FR-003 – FR-007).

const GENERIC = 'Something went wrong. Try again.'

async function logIn(page: Page) {
  await openCurtain(page).getByLabel('Email', { exact: true }).fill('test@example.com')
  await openCurtain(page).locator('input[autocomplete="current-password"]').fill('password123')
  await openCurtain(page).getByRole('button', { name: 'Log in' }).click()
}

test.describe('Log in and Sign up', () => {
  test('E1: wrong email or password — both fields red', async ({ page }) => {
    const { fail } = await mockSupabase(page)
    await fail('/auth/v1/token', 400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' })
    await page.goto('/')
    await logIn(page)
    await expect(page.getByText('Wrong email or password.')).toBeVisible()
    await expect(openCurtain(page).getByLabel('Email', { exact: true })).toHaveAttribute('aria-invalid', 'true')
  })

  test('E2: email not confirmed', async ({ page }) => {
    const { fail } = await mockSupabase(page)
    await fail('/auth/v1/token', 400, { error_code: 'email_not_confirmed', msg: 'Email not confirmed' })
    await page.goto('/')
    await logIn(page)
    await expect(
      page.getByText("Oops, your email isn't confirmed yet. Check your inbox and confirm it."),
    ).toBeVisible()
  })

  test('an unknown server error about email shows the generic text above the button, Email not red', async ({ page }) => {
    const { fail } = await mockSupabase(page)
    await fail('/auth/v1/token', 429, { error_code: 'over_email_send_rate_limit', msg: 'Email rate limit exceeded' })
    await page.goto('/')
    await logIn(page)
    await expect(page.getByText(GENERIC)).toBeVisible()
    await expect(page.getByText(/rate limit/i)).toHaveCount(0)
    await expect(openCurtain(page).getByLabel('Email', { exact: true })).toHaveAttribute('aria-invalid', 'false')
  })

  test('E3: email already has an account', async ({ page }) => {
    const { fail } = await mockSupabase(page)
    await fail('/auth/v1/signup', 422, { error_code: 'user_already_exists', msg: 'User already registered' })
    await page.goto('/')
    await page.locator('section').filter({ hasText: 'Sign up' }).click()
    await openCurtain(page).getByLabel('Email', { exact: true }).fill('test@example.com')
    await openCurtain(page).locator('input[autocomplete="new-password"]').fill('password123')
    await openCurtain(page).getByRole('button', { name: 'Create account' }).click()
    await expect(
      page.getByText('Looks like this email already has an account. Log in with it instead.'),
    ).toBeVisible()
  })

  test('E4: short password; the hint «At least 8 characters» stays', async ({ page }) => {
    await mockSupabase(page)
    await page.goto('/')
    await page.locator('section').filter({ hasText: 'Sign up' }).click()
    await openCurtain(page).getByLabel('Email', { exact: true }).fill('test@example.com')
    await openCurtain(page).locator('input[autocomplete="new-password"]').fill('short')
    await openCurtain(page).getByRole('button', { name: 'Create account' }).click()
    await expect(page.getByText('Security needs a longer password.')).toBeVisible()
    await expect(page.getByText('At least 8 characters')).toBeVisible()
  })
})

test.describe('New calendar', () => {
  test('E10: price 0 → «How much is one session?»', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await openCurtain(page).getByLabel('Name').fill('Yoga')
    await openCurtain(page).getByLabel('Price per session').fill('0')
    await openCurtain(page).getByLabel('Amount').fill('750')
    await openCurtain(page).getByLabel('Sessions', { exact: true }).fill('10')
    await openCurtain(page).getByRole('button', { name: 'Create calendar' }).click()
    await expect(page.getByText('How much is one session?')).toBeVisible()
  })

  // Дріб, введений у Sessions руками, нічого не рахує (спец «Amount, sessions and price», edge cases).
  test('E12: 9.5 typed into Sessions → whole-number error under Sessions', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await page.goto('/')
    await openCurtain(page).getByLabel('Name').fill('Yoga')
    await openCurtain(page).getByLabel('Price per session').fill('75')
    await openCurtain(page).getByLabel('Sessions', { exact: true }).fill('9.5')
    await openCurtain(page).getByLabel('Amount').fill('712.5')
    await openCurtain(page).getByRole('button', { name: 'Create calendar' }).click()
    await expect(page.getByText("Sessions must be a whole number — half a session won't count 🙂")).toBeVisible()
  })
})

test.describe('Schedule popover', () => {
  test('E14: To before From → Benjamin Button, button disabled', async ({ page }) => {
    await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10)] })
    await page.goto('/')
    await dayCell(page).click()
    const times = page.locator('input[type="time"]')
    await times.nth(0).fill('18:00')
    await times.nth(1).fill('17:00')
    await expect(
      page.getByText('Are you Benjamin Button, living backwards in time? Sorry, here time only moves forward.'),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Schedule session' })).toBeDisabled()
  })

  test('a failed save shows the generic text above the button', async ({ page }) => {
    const { fail } = await mockSupabase(page, { signedIn: true, packs: [pack('Yoga', 10)] })
    await fail('/rest/v1/sessions', 500, { message: 'internal error' }, 'POST')
    await page.goto('/')
    await dayCell(page).click()
    await page.getByRole('button', { name: 'Schedule session' }).click()
    await expect(page.getByText(GENERIC)).toBeVisible()
    await expect(page.getByText('internal error')).toHaveCount(0)
  })
})

test.describe('Profile', () => {
  async function openChangeEmail(page: Page) {
    await page.goto('/')
    await openCurtain(page).getByRole('button', { name: 'Profile', exact: true }).click()
    await openCurtain(page).getByRole('button', { name: 'Change email' }).first().click()
  }

  test('E18: the current email again', async ({ page }) => {
    await mockSupabase(page, { signedIn: true })
    await openChangeEmail(page)
    await openCurtain(page).getByLabel('New email').fill('TEST@example.com')
    await openCurtain(page).getByRole('button', { name: 'Change email' }).last().click()
    await expect(page.getByText('This is already your current email. To change it, enter a different one.')).toBeVisible()
    await expect(openCurtain(page).getByLabel('New email')).toHaveAttribute('aria-invalid', 'true')
  })

  test('E19: the server refuses → generic above «Change email», field not red', async ({ page }) => {
    const { fail } = await mockSupabase(page, { signedIn: true })
    await fail('/auth/v1/user', 500, { msg: 'Error sending email change email' }, 'PUT')
    await openChangeEmail(page)
    await openCurtain(page).getByLabel('New email').fill('other@example.com')
    await openCurtain(page).getByRole('button', { name: 'Change email' }).last().click()
    await expect(page.getByText(GENERIC)).toBeVisible()
    await expect(openCurtain(page).getByLabel('New email')).toHaveAttribute('aria-invalid', 'false')
  })
})

test.describe('Loading', () => {
  test('calendars could not load → generic text, no technical text', async ({ page }) => {
    const { fail } = await mockSupabase(page, { signedIn: true })
    await fail('/rest/v1/packs', 500, { message: 'relation "public.lessons" does not exist' }, 'GET')
    await page.goto('/')
    await expect(page.getByText(GENERIC)).toBeVisible()
    await expect(page.getByText(/relation/)).toHaveCount(0)
  })

  test('a malformed share link → generic text', async ({ page }) => {
    const { fail } = await mockSupabase(page)
    await fail('/rest/v1/rpc/get_shared_pack', 400, { code: '22P02', message: 'invalid input syntax for type uuid' })
    await page.goto('/?view=not-a-link')
    await expect(page.getByText(GENERIC)).toBeVisible()
    await expect(page.getByText(/uuid/)).toHaveCount(0)
  })
})
