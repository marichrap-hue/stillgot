import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import en from '../../src/locales/en.json'

// Тексти у файлах перекладу мають збігатися зі специфікаціями слово в слово:
// «Session and friendly errors» (specs/003-session-and-friendly-errors/spec.md, таблиці FR-002 і FR-004)
// «Rename and delete a calendar» (specs/005-rename-delete-calendar/spec.md, таблиця «New texts»)
// «Order and date in the new calendar form» (specs/007-form-order-and-date/spec.md, FR-013)
// «Kit by the standards» (specs/010-kit-standards/components.md, таблиця «New texts»)
// «Simple components» (specs/011-simple-components/components.md, таблиця «New texts»)
// «Composed components» (specs/012-composed-components/components.md, таблиця «New texts»)
// і «Amount, sessions and price» (specs/002-new-calendar-calculation/spec.md, таблиця «New interface texts»).

// Рядки таблиць специфікації: клітинки без країв.
function tableRows(path: string): string[][] {
  const spec = readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
  return spec
    .split('\n')
    .filter((l) => /^\s*\|/.test(l) && !/^\s*\|\s*-/.test(l))
    .map((l) => l.trim().slice(1, -1).split('|').map((c) => c.trim()))
}

const rows = tableRows('specs/003-session-and-friendly-errors/spec.md')
const renameDeleteRows = tableRows('specs/005-rename-delete-calendar/spec.md')
const calculationRows = tableRows('specs/002-new-calendar-calculation/spec.md')
const dateFieldRows = tableRows('specs/007-form-order-and-date/spec.md')
const kitRows = tableRows('specs/010-kit-standards/components.md')
const composedRows = tableRows('specs/012-composed-components/components.md')
const simpleRows = tableRows('specs/011-simple-components/components.md')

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

// «Rename and delete a calendar»: ключ → перший стовпчик таблиці «New texts» (Key · EN · UK · DE).
const CALENDAR_SETTINGS: Record<string, string> = {
  'calendarSettings.title': 'Popover title',
  'calendarSettings.close': 'Close icon label',
  'calendarSettings.rename': 'Rename row',
  'calendarSettings.name': 'Name field',
  'calendarSettings.saveName': 'Save button',
  'calendarSettings.nameSaved': 'Saved note',
  'calendarSettings.delete': 'Delete row',
  'calendarSettings.deleteWarning': 'Delete warning',
  'calendarSettings.deleteForGood': 'Final delete button (red)',
  'calendarSettings.cancel': 'Cancel',
  'calendarSettings.wait': 'Busy',
}

// «Amount, sessions and price»: ключ → перший стовпчик таблиці текстів (Key · EN · UK · DE).
const CALCULATION: Record<string, string> = {
  'newCalendar.amount': 'Amount label',
  'checkNumbers.title': 'Popup title',
  'checkNumbers.question': 'Question',
  'checkNumbers.keepAmount': 'Option 1 label',
  'checkNumbers.priceBecomes': 'Option 1 result',
  'checkNumbers.keepPrice': 'Option 2 label',
  'checkNumbers.amountBecomes': 'Option 2 result',
  'checkNumbers.apply': 'Button',
  'checkNumbers.close': 'Close icon label',
}

// «Order and date in the new calendar form»: ключ → перший стовпчик таблиці іконок (Icon · EN · UK · DE).
const DATE_FIELD: Record<string, string> = {
  'newCalendar.clearDate': 'Cross',
  'newCalendar.chooseDate': 'Calendar',
}

// «Kit by the standards»: ключ → перший стовпчик таблиці «New texts» (Key · EN · UK · DE).
const FIELDS: Record<string, string> = {
  'field.enterCalendarName': 'Name',
  'field.enterEmail': 'Email, New email',
  'field.enterPassword': 'Password',
  'field.chooseTime': 'Clock icon label',
}

// Таблиці з чотирьох стовпчиків: підпис рядка, EN, UK, DE.
// «Simple components»: те саме.
const DAY: Record<string, string> = {
  'grid.more': 'Day, sessions that do not fit',
}
// «Composed components»: те саме.
const COMPOSED: Record<string, string> = {
  'view.month': 'View, selected',
  'view.week': 'View, disabled',
  'view.comingSoon': 'Note of a view that is not built yet',
  'schedule.removeSession': 'Action of a passed session',
  'schedule.removeSessionQuestion': 'Question after it',
}
const FOUR_COLUMNS = [
  [CALCULATION, calculationRows],
  [CALENDAR_SETTINGS, renameDeleteRows],
  [DATE_FIELD, dateFieldRows],
  [FIELDS, kitRows],
  [DAY, simpleRows],
  [COMPOSED, composedRows],
] as const

const LANG_COLUMN = { en: 2, uk: 3, de: 4 } as const

// Текст зі специфікації для ключа й мови.
function specText(key: string, lang: keyof typeof LANG_COLUMN): string {
  const four = FOUR_COLUMNS.find(([labels]) => key in labels)
  if (four) {
    const [labels, table] = four
    const row = table.find((r) => r.length === 4 && r[0] === labels[key])
    if (!row) throw new Error(`No row in spec for ${key}`)
    return row[LANG_COLUMN[lang] - 1]
  }
  const row = key in LABELS
    ? rows.find((r) => r.length === 5 && r[2] === LABELS[key])
    : rows.find((r) => r.length === 5 && r[0] === ERRORS[key])
  if (!row) throw new Error(`No row in spec for ${key}`)
  return row[LANG_COLUMN[lang]]
}

const ALL_KEYS = [...Object.keys(LABELS), ...Object.keys(ERRORS), ...Object.keys(CALENDAR_SETTINGS), ...Object.keys(CALCULATION), ...Object.keys(DATE_FIELD), ...Object.keys(FIELDS), ...Object.keys(DAY), ...Object.keys(COMPOSED)].sort()

describe('English texts (src/locales/en.json)', () => {
  it('has exactly the keys of the specs', () => {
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
