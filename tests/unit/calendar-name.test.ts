import { describe, expect, it } from 'vitest'
import { checkCalendarName } from '../../src/validateNewPack'

// Назва календаря — однакова перевірка для «+ New» і «Rename»
// (specs/005-rename-delete-calendar: FR-004, research R3, data-model.md Calendar.name).

const E8 = 'What shall we call this calendar?'
const E9 = 'Oh, trying to make a duplicate? This calendar already exists.'

describe('checkCalendarName', () => {
  it('trims spaces around the name', () => {
    expect(checkCalendarName('  Yoga  ', [])).toEqual({ ok: true, name: 'Yoga' })
  })

  it('E8 for an empty name or only spaces', () => {
    expect(checkCalendarName('', [])).toEqual({ ok: false, message: E8 })
    expect(checkCalendarName('   ', [])).toEqual({ ok: false, message: E8 })
  })

  it('E9 for the name of another calendar in any case', () => {
    expect(checkCalendarName('english', ['Yoga', 'English'])).toEqual({ ok: false, message: E9 })
    expect(checkCalendarName(' ENGLISH ', ['English'])).toEqual({ ok: false, message: E9 })
  })

  it('the calendar’s own name with another case is fine (it is not among the other names)', () => {
    expect(checkCalendarName('yoga', ['English'])).toEqual({ ok: true, name: 'yoga' })
  })
})
