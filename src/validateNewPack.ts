import { t } from './i18n'

// Порядок числових полів — один на всіх: за ним стоять поля у формі «+ New» і у вікні
// «Sessions don't divide evenly», за ним ідуть і перевірки. Змінити порядок — змінити цей рядок.
export const NUMBER_FIELDS = ['price', 'sessions', 'amount'] as const
export type NumberField = (typeof NUMBER_FIELDS)[number]

// Підпис і клавіатура числових полів — однакові у формі й у вікні.
export const NUMBER_LOOK = {
  price: { label: 'newCalendar.pricePerSession', inputMode: 'decimal', placeholder: '0.00' },
  sessions: { label: 'newCalendar.sessions', inputMode: 'numeric', placeholder: '0' },
  amount: { label: 'newCalendar.amount', inputMode: 'decimal', placeholder: '0.00' },
} as const

// Перевірка форми «+ New» перед збереженням, одна помилка за раз, у порядку полів форми:
// назва → назва не повторюється → ціна → кількість занять → сума (E8–E12).

export type NewPackField = 'name' | NumberField

export type NewPackCheck =
  | ({ ok: true; name: string } & Record<NumberField, number>)
  | { ok: false; field: NewPackField; message: string }

const isPositive = (n: number) => n > 0

const RULES = {
  price: { valid: isPositive, error: 'errors.priceMissing' },
  sessions: { valid: (n: number) => Number.isInteger(n) && n >= 1, error: 'errors.sessionsNotWhole' },
  amount: { valid: isPositive, error: 'errors.amountMissing' },
} as const

export function validateNewPack(
  input: { name: string } & Record<NumberField, string>,
  existingNames: string[],
): NewPackCheck {
  const named = checkCalendarName(input.name, existingNames)
  if (!named.ok) return { ok: false, field: 'name', message: named.message }
  const numbers = { price: 0, sessions: 0, amount: 0 }
  for (const field of NUMBER_FIELDS) {
    const n = num(input[field])
    if (n === null || !RULES[field].valid(n)) return { ok: false, field, message: t(RULES[field].error) }
    numbers[field] = n
  }
  return { ok: true, name: named.name, ...numbers }
}

// Назва календаря — і в «+ New», і в «Rename»: без пробілів по краях, не порожня (E8), не така сама,
// як в іншого календаря, без огляду на великі й малі літери (E9). `otherNames` — назви інших календарів:
// при перейменуванні власна назва туди не входить, тож «Yoga» → «yoga» можна.
export function checkCalendarName(
  input: string,
  otherNames: string[],
): { ok: true; name: string } | { ok: false; message: string } {
  const name = input.trim()
  if (!name) return { ok: false, message: t('errors.calendarNameMissing') }
  if (otherNames.some((x) => x.toLowerCase() === name.toLowerCase()))
    return { ok: false, message: t('errors.calendarNameTaken') }
  return { ok: true, name }
}

// Число з поля: кома як крапка; порожнє чи не число — null.
export function num(v: string): number | null {
  if (v.trim() === '') return null
  const n = Number(v.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}
