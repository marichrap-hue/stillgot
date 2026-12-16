import { describe, expect, it } from 'vitest'
import {
  applyPopup,
  closePopup,
  emptyForm,
  leaveField,
  popupView,
  type FormNumbers,
  type NumberField,
  type Popup,
} from '../../src/packNumbers'

// Правила форми «+ New» зі специфікації «Amount, sessions and price».
// Людина вводить число й виходить з поля — тоді рахується третє (research R2).

function type(form: FormNumbers, field: NumberField, value: string) {
  return leaveField({ ...form, [field]: value }, field)
}
// Кілька полів підряд; вікно не має відкритись.
function fill(...steps: [NumberField, string][]): FormNumbers {
  let form = emptyForm()
  for (const [field, value] of steps) {
    const r = type(form, field, value)
    expect(r.popup).toBeNull()
    form = r.form
  }
  return form
}
const nums = (f: FormNumbers) => [f.amount, f.sessions, f.price]
const full = () => fill(['amount', '750'], ['sessions', '10'])

describe('two fields give the third (US1, FR-001, FR-005)', () => {
  it('Amount 750 + Sessions 10 → Price 75', () => {
    expect(nums(fill(['amount', '750'], ['sessions', '10']))).toEqual(['750', '10', '75'])
  })
  it('Amount 750 + Sessions 7 → Price 107.14, no popup', () => {
    expect(nums(fill(['amount', '750'], ['sessions', '7']))).toEqual(['750', '7', '107.14'])
  })
  it('Price 75 + Sessions 10 → Amount 750', () => {
    expect(nums(fill(['price', '75'], ['sessions', '10']))).toEqual(['750', '10', '75'])
  })
  it('Amount 750 + Price 75 → Sessions 10', () => {
    expect(nums(fill(['amount', '750'], ['price', '75']))).toEqual(['750', '10', '75'])
  })
  it('1000 for 3 sessions → 333.33, no popup', () => {
    expect(fill(['amount', '1000'], ['sessions', '3']).price).toBe('333.33')
  })
  it('reads a decimal comma as a dot', () => {
    expect(fill(['price', '37,5'], ['sessions', '4']).amount).toBe('150')
  })
  it('one field alone calculates nothing', () => {
    expect(nums(fill(['amount', '750']))).toEqual(['750', '', ''])
  })
  it('a fraction typed into Sessions calculates nothing (E12 on «Create calendar»)', () => {
    expect(nums(fill(['amount', '750'], ['sessions', '9.5']))).toEqual(['750', '9.5', ''])
  })
  it('never overwrites a number the person typed, even a wrong one (E10 on «Create calendar»)', () => {
    expect(nums(fill(['price', '0'], ['amount', '750'], ['sessions', '10']))).toEqual(['750', '10', '0'])
    expect(nums(fill(['price', '75'], ['sessions', '9.5'], ['amount', '712.5']))).toEqual(['712.5', '9.5', '75'])
  })
    it('nothing changes when a field is left without a change', () => {
    const form = full()
    expect(leaveField(form, 'sessions').form).toEqual(form)
  })
  it('clearing one of the two typed fields clears the calculated one (Form.calculated)', () => {
    const form = full()
    expect(form.calculated).toBe('price')
    expect(nums(type(form, 'sessions', '').form)).toEqual(['750', '', ''])
  })
  it('remembers the field filled first (Form.filledFirst)', () => {
    expect(fill(['price', '80'], ['sessions', '10']).filledFirst).toBe('price')
    expect(full().filledFirst).toBe('amount')
  })
})

describe('changing one number keeps the amount (US2, FR-002–FR-004)', () => {
  it('Sessions 12 → Price 62.5, Amount stays', () => {
    expect(nums(type(full(), 'sessions', '12').form)).toEqual(['750', '12', '62.5'])
  })
  it('Price 50 → Sessions 15, Amount stays', () => {
    expect(nums(type(full(), 'price', '50').form)).toEqual(['750', '15', '50'])
  })
  it('Amount 900 → Sessions 12, Price stays', () => {
    expect(nums(type(full(), 'amount', '900').form)).toEqual(['900', '12', '75'])
  })
  it('Amount 800 → popup with 10.667', () => {
    const r = type(full(), 'amount', '800')
    expect(r.popup?.question).toEqual({ amount: '800', price: '75', exact: '10.667', sessions: '11' })
  })
})

describe("«Sessions don't divide evenly» (US3, FR-006–FR-011)", () => {
  const opened = () => {
    const r = type(fill(['amount', '750']), 'price', '80')
    if (!r.popup) throw new Error('popup expected')
    return r
  }

  it('opens with 750 / 80 / 9, exact 9.375, «Keep amount» chosen (Popup.exact, Popup.sessions)', () => {
    const { popup } = opened()
    expect(popup).toMatchObject({ amount: '750', price: '80', sessions: '9', choice: 'keepAmount', from: 'price' })
    expect(popup.question).toEqual({ amount: '750', price: '80', exact: '9.375', sessions: '9' })
    expect(popupView(popup)).toMatchObject({ valid: true, matching: false, priceResult: '83.33', amountResult: '720' })
  })

  it('results follow the inputs: Sessions 10 → 75 and 800', () => {
    const popup: Popup = { ...opened().popup!, sessions: '10' }
    expect(popupView(popup)).toMatchObject({ priceResult: '75', amountResult: '800' })
  })

  it('rounds half up and to at least 1', () => {
    const at = (amount: string, price: string) => type(fill(['amount', amount]), 'price', price).popup?.sessions
    expect(at('950', '100')).toBe('10') // 9.5
    expect(at('750', '1000')).toBe('1') // 0.75
    expect(at('50', '1000')).toBe('1') // 0.05
  })

  it('numbers that match → no choice', () => {
    const popup: Popup = { ...opened().popup!, sessions: '10', price: '75' }
    expect(popupView(popup).matching).toBe(true)
  })

  it('an invalid input → its error, no results, Apply not allowed', () => {
    for (const [field, value] of [
      ['sessions', '9.5'],
      ['sessions', '0'],
      ['amount', '0'],
      ['price', ''],
    ] as const) {
      const view = popupView({ ...opened().popup!, [field]: value })
      expect(view.errors[field]).toBe(true)
      expect(view).toMatchObject({ valid: false, priceResult: null, amountResult: null })
    }
  })

  it('Apply with «Keep amount» → 750 / 9 / 83.33', () => {
    const { form, popup } = opened()
    expect(nums(applyPopup(form, popup!))).toEqual(['750', '9', '83.33'])
  })

  it('Apply with «Keep price» → 720 / 9 / 80', () => {
    const { form, popup } = opened()
    expect(nums(applyPopup(form, { ...popup!, choice: 'keepPrice' }))).toEqual(['720', '9', '80'])
  })

  it('Apply with matching numbers takes them as they are', () => {
    const { form, popup } = opened()
    expect(nums(applyPopup(form, { ...popup!, sessions: '10', price: '75', choice: 'keepPrice' }))).toEqual([
      '750',
      '10',
      '75',
    ])
  })

  it('Close keeps only the field filled first', () => {
    const { form } = opened()
    expect(nums(closePopup(form))).toEqual(['750', '', ''])
  })

  it('changing Price from 75 to 80 in a full form opens it (US3 6)', () => {
    expect(type(full(), 'price', '80').popup?.question.exact).toBe('9.375')
  })
})
