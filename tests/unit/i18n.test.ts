import { describe, expect, it } from 'vitest'
import { t } from '../../src/i18n'

// Тексти з числами: {amount}, {price}… замінюються значеннями (спец «Amount, sessions and price», R6).
describe('t(key, values)', () => {
  it('fills every placeholder', () => {
    expect(t('checkNumbers.question', { amount: '750', price: '80', exact: '9.375', sessions: '9' })).toBe(
      "Sadly, maths isn't on your side: 750 ÷ 80 = 9.375 sessions. We rounded to 9. Keep it, or enter your own?",
    )
    expect(t('checkNumbers.keepAmount', { amount: '750' })).toBe('Keep amount 750')
  })

  it('returns a text without placeholders as it is', () => {
    expect(t('newCalendar.sessions')).toBe('Sessions')
  })

  it('leaves a placeholder visible when its value is missing', () => {
    expect(t('checkNumbers.keepPrice', {})).toBe('Keep price {price}')
  })
})
