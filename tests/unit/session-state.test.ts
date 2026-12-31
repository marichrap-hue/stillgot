import { describe, expect, it } from 'vitest'
import { localDay, sessionStatus, withStatusesAt } from '../../src/sessionState'
import type { Pack } from '../../src/data'

// Правило «заняття минуло» (spec «Sessions pass automatically», data-model.md «Session state»).
// Час — місцевий час пристрою: new Date(рік, місяць-1, день, год, хв).
const at = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min)
const NOON = at(2026, 12, 16, 12)

const s = (date: string, startTime: string | null = null, endTime: string | null = null) => ({
  date,
  startTime,
  endTime,
})

describe('localDay', () => {
  it('is the day of the device, with leading zeros', () => {
    expect(localDay(NOON)).toBe('2026-12-16')
    expect(localDay(at(2027, 1, 5, 9))).toBe('2027-01-05')
  })

  it('changes at local midnight', () => {
    expect(localDay(at(2026, 12, 31, 23, 59))).toBe('2026-12-31')
    expect(localDay(at(2027, 1, 1, 0, 30))).toBe('2027-01-01')
  })
})

describe('sessionStatus', () => {
  it('a day before today is always passed, whatever the time', () => {
    expect(sessionStatus(s('2026-12-15'), NOON)).toBe('done')
    expect(sessionStatus(s('2026-12-15', '23:00', '23:59'), NOON)).toBe('done')
    expect(sessionStatus(s('2026-11-02', '10:00'), NOON)).toBe('done')
  })

  it('a day after today is always planned', () => {
    expect(sessionStatus(s('2026-12-17'), NOON)).toBe('planned')
    expect(sessionStatus(s('2026-12-17', '00:00', '00:30'), NOON)).toBe('planned')
  })

  it('today with start and end: planned until the end time, passed from it', () => {
    const today = s('2026-12-16', '10:00', '11:00')
    expect(sessionStatus(today, at(2026, 12, 16, 10, 30))).toBe('planned')
    expect(sessionStatus(today, at(2026, 12, 16, 10, 59))).toBe('planned')
    expect(sessionStatus(today, at(2026, 12, 16, 11, 0))).toBe('done')
  })

  it('today with a start time only: passed from the start time', () => {
    const today = s('2026-12-16', '10:00')
    expect(sessionStatus(today, at(2026, 12, 16, 9, 59))).toBe('planned')
    expect(sessionStatus(today, at(2026, 12, 16, 10, 0))).toBe('done')
  })

  it('today with an end time only: passed from the end time', () => {
    const today = s('2026-12-16', null, '11:00')
    expect(sessionStatus(today, at(2026, 12, 16, 10, 59))).toBe('planned')
    expect(sessionStatus(today, at(2026, 12, 16, 11, 0))).toBe('done')
  })

  it('today without a time: planned until midnight, passed the next day', () => {
    const today = s('2026-12-16')
    expect(sessionStatus(today, at(2026, 12, 16, 0, 0))).toBe('planned')
    expect(sessionStatus(today, at(2026, 12, 16, 23, 59))).toBe('planned')
    expect(sessionStatus(today, at(2026, 12, 17, 0, 0))).toBe('done')
  })

  it('works across month and year ends', () => {
    expect(sessionStatus(s('2026-12-31'), at(2026, 12, 31, 23, 59))).toBe('planned')
    expect(sessionStatus(s('2026-12-31'), at(2027, 1, 1, 0, 0))).toBe('done')
    expect(sessionStatus(s('2026-11-30', '22:00'), at(2026, 12, 1, 0, 0))).toBe('done')
  })

  it('accepts times with seconds, as the database returns them', () => {
    expect(sessionStatus(s('2026-12-16', '10:00:00', '11:00:00'), at(2026, 12, 16, 11, 0))).toBe('done')
  })
})

describe('withStatusesAt', () => {
  const packs: Pack[] = [
    {
      id: 'p1',
      name: 'Yoga',
      total: 10,
      paidOn: '2026-12-01',
      shareToken: null,
      sessions: [
        { id: 'a', date: '2026-12-10', status: 'planned', startTime: '18:00', endTime: null },
        { id: 'b', date: '2026-12-16', status: 'done', startTime: '18:00', endTime: '19:00' },
      ],
    },
    { id: 'p2', name: 'English', total: 5, paidOn: null, shareToken: 'tok', sessions: [] },
  ]

  it('sets the state of every session from the rule and keeps everything else', () => {
    const result = withStatusesAt(packs, NOON)
    expect(result[0].sessions.map((x) => x.status)).toEqual(['done', 'planned'])
    expect(result[0]).toEqual({ ...packs[0], sessions: result[0].sessions })
    expect(result[0].sessions[0]).toEqual({ ...packs[0].sessions[0], status: 'done' })
    expect(result[1]).toEqual(packs[1])
  })

  it('does not change the packs it is given', () => {
    withStatusesAt(packs, NOON)
    expect(packs[0].sessions[0].status).toBe('planned')
  })
})
