import { describe, expect, it } from 'vitest'
import { dayLines } from '../../src/dayLines'

describe('sessions in a day of the calendar', () => {
  it('shows all of them while they fit', () => {
    expect(dayLines(0, 2)).toEqual({ shown: 0 })
    expect(dayLines(1, 1)).toEqual({ shown: 1 })
    expect(dayLines(2, 2)).toEqual({ shown: 2 })
  })
  it('the last line says how many more there are', () => {
    expect(dayLines(4, 2)).toEqual({ shown: 1, more: 3 })
    expect(dayLines(5, 4)).toEqual({ shown: 3, more: 2 })
  })
  it('without room for a line — nothing, the colour of the day is enough', () => {
    expect(dayLines(1, 0)).toEqual({ shown: 0 })
    expect(dayLines(3, 0)).toEqual({ shown: 0 })
  })
  it('with one line only — how many there are', () => {
    expect(dayLines(3, 1)).toEqual({ shown: 0, total: 3 })
  })
})
