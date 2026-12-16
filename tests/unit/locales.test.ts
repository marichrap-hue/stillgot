import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import en from '../../src/locales/en.json'

// Тексти фічі «Session and friendly errors» мають збігатися зі специфікацією слово в слово
// (specs/003-session-and-friendly-errors/spec.md, таблиці FR-002 і FR-004).

const SPEC = readFileSync(new URL('../../specs/003-session-and-friendly-errors/spec.md', import.meta.url), 'utf8')

// Рядки таблиць специфікації: клітинки без країв.
const rows = SPEC.split('\n')
  .filter((l) => /^\s*\|/.test(l) && !/^\s*\|\s*-/.test(l))
  .map((l) => l.trim().slice(1, -1).split('|').map((c) => c.trim()))

// Ключ → як знайти рядок у таблиці. FR-002: за англійським текстом (3-й стовпчик).
// FR-004: за номером помилки (1-й стовпчик).
const LABELS: Record<string, string> = {
  'newCalendar.pricePerSession': 'Price per session',
  'newCalendar.sessions': 'Sessions',
  'schedule.scheduleSession': 'Schedule session',
  'schedule.cancelSessionQuestion': 'Cancel session?',
  'schedule.allScheduled': 'All paid sessions are scheduled.',
  'grid.editSession': 'Edit session',
  'profile.deleteWarning': "All your calendars and sessions are deleted with the account. This can't be undone.",
}
const ERRORS: Record<string, string> = {
  'errors.wrongCredentials': 'E1',
  'errors.emailNotConfirmed': 'E2',
  'errors.emailTaken': 'E3',
  'errors.passwordTooShort': 'E4',
  'errors.calendarNameMissing': 'E8',
  'errors.calendarNameTaken': 'E9',
  'errors.priceMissing': 'E10',
  'errors.amountMissing': 'E11',
  'errors.sessionsNotWhole': 'E12',
  'errors.timeBackwards': 'E14',
  'errors.sameEmail': 'E18',
  'errors.generic': 'E5–E7, E13, E15–E17, E19–E23',
}

const LANG_COLUMN = { en: 2, uk: 3, de: 4 } as const

// Текст зі специфікації для ключа й мови.
function specText(key: string, lang: keyof typeof LANG_COLUMN): string {
  const row = key in LABELS
    ? rows.find((r) => r.length === 5 && r[2] === LABELS[key])
    : rows.find((r) => r.length === 5 && r[0] === ERRORS[key])
  if (!row) throw new Error(`No row in spec for ${key}`)
  return row[LANG_COLUMN[lang]]
}

const ALL_KEYS = [...Object.keys(LABELS), ...Object.keys(ERRORS)].sort()

describe('English texts (src/locales/en.json)', () => {
  it('has exactly the keys of contracts/texts.md', () => {
    expect(Object.keys(en).sort()).toEqual(ALL_KEYS)
  })

  it.each(ALL_KEYS)('%s equals the spec word for word', (key) => {
    expect(en[key as keyof typeof en]).toBe(specText(key, 'en'))
  })

  it('never names the paid unit «class» or «lesson»', () => {
    for (const value of Object.values(en)) expect(value).not.toMatch(/class|lesson/i)
  })
})

// User story 3: українська й німецька — ті самі ключі, тексти як у специфікації (FR-008, FR-010).
describe.each([
  ['uk', 'src/locales/uk.json'],
  ['de', 'src/locales/de.json'],
] as const)('%s texts (%s)', (lang, file) => {
  const texts = JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')) as Record<string, string>

  it('has exactly the keys of en.json', () => {
    expect(Object.keys(texts).sort()).toEqual(Object.keys(en).sort())
  })

  it.each(ALL_KEYS)('%s equals the spec word for word', (key) => {
    expect(texts[key]).toBe(specText(key, lang))
    expect(texts[key]).not.toBe('')
  })
})
