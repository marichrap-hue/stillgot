import { describe, expect, it } from 'vitest'
import { validateNewPack } from '../../src/validateNewPack'

// Форма «+ New»: перевірки в порядку полів форми; одна помилка за раз (E8–E12).

const ok = { name: 'Yoga', price: '75', sessions: '10', amount: '750' }
const check = (patch: Partial<typeof ok>, existing: string[] = []) => validateNewPack({ ...ok, ...patch }, existing)

describe('validateNewPack', () => {
  it('accepts a valid form and returns the numbers', () => {
    expect(check({ name: '  Yoga  ', price: '37,5', amount: '375' })).toEqual({
      ok: true,
      name: 'Yoga',
      price: 37.5,
      sessions: 10,
      amount: 375,
    })
  })

  it('E8: empty name', () => {
    expect(check({ name: '   ' })).toEqual({ ok: false, field: 'name', message: 'What shall we call this calendar?' })
  })

  it('E9: same name as an existing calendar, any case', () => {
    expect(check({ name: 'yoga' }, ['Yoga'])).toEqual({
      ok: false,
      field: 'name',
      message: 'Oh, trying to make a duplicate? This calendar already exists.',
    })
  })

  it.each(['', '0', '-5', 'abc'])('E10: price «%s»', (price) => {
    expect(check({ price })).toEqual({ ok: false, field: 'price', message: 'How much is one session?' })
  })

  it.each(['', '0', '-1', 'abc'])('E11: amount «%s»', (amount) => {
    expect(check({ amount })).toEqual({ ok: false, field: 'amount', message: 'How much did you pay for the pack?' })
  })

  it.each(['', '0', '9.33', '9,5'])('E12: sessions «%s»', (sessions) => {
    expect(check({ amount: '700', sessions })).toEqual({
      ok: false,
      field: 'sessions',
      message: "Sessions must be a whole number — half a session won't count 🙂",
    })
  })

  it('checks in order: name before price before sessions before amount', () => {
    expect(check({ name: '', price: '', sessions: '', amount: '' })).toMatchObject({ field: 'name' })
    expect(check({ price: '', sessions: '', amount: '' })).toMatchObject({ field: 'price' })
    expect(check({ sessions: '', amount: '' })).toMatchObject({ field: 'sessions' })
  })
})
