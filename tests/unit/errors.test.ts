import { afterEach, describe, expect, it, vi } from 'vitest'
import { FieldError, friendlyError, toFormError } from '../../src/errors'

const GENERIC = 'Something went wrong. Try again.'

afterEach(() => vi.restoreAllMocks())

// Будь-яка помилка сервера чи зв'язку → один дружній текст; технічний — лише в консоль (FR-005, FR-006).
describe('friendlyError', () => {
  it.each([
    ['an Error', new Error('invalid input syntax for type uuid')],
    ['a string', 'Failed to fetch'],
    ['an object', { code: '42P01', message: 'relation "public.lessons" does not exist' }],
  ])('turns %s into the generic text and logs the original', (_, err) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(friendlyError(err)).toBe(GENERIC)
    expect(log).toHaveBeenCalledWith(err)
  })
})

// Вхід, реєстрація, новий пароль: відомі відповіді сервера → свій текст і поле; решта → над кнопкою (FR-003).
describe('toFormError', () => {
  it('wrong credentials → E1 on both fields', () => {
    expect(toFormError(new Error('Invalid login credentials'))).toEqual({
      field: 'both',
      message: 'Wrong email or password.',
    })
  })

  it('email not confirmed → E2 under Email', () => {
    expect(toFormError(new Error('Email not confirmed'))).toEqual({
      field: 'email',
      message: "Oops, your email isn't confirmed yet. Check your inbox and confirm it.",
    })
  })

  it('already registered → E3 under Email', () => {
    expect(toFormError(new Error('User already registered'))).toEqual({
      field: 'email',
      message: 'Looks like this email already has an account. Log in with it instead.',
    })
  })

  it('a field error from the form itself keeps its field and text (E4)', () => {
    expect(toFormError(new FieldError('password', 'Security needs a longer password.'))).toEqual({
      field: 'password',
      message: 'Security needs a longer password.',
    })
  })

  it.each([
    'Email rate limit exceeded',
    'Unable to validate email address: invalid format',
    'Password should contain at least one character of each kind',
    'Failed to fetch',
  ])('any other server answer («%s») → generic text above the button, no field red', (raw) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(toFormError(new Error(raw))).toEqual({ field: 'form', message: GENERIC })
  })
})
