import { t } from './i18n'

// Перевірка форми «+ New» перед збереженням. Порядок як і раніше, одна помилка за раз:
// назва → назва не повторюється → ціна → сума → кількість занять (E8–E12).

export type NewPackField = 'name' | 'price' | 'amount' | 'total'

export type NewPackCheck =
  | { ok: true; name: string; price: number; amount: number; total: number }
  | { ok: false; field: NewPackField; message: string }

export function validateNewPack(
  input: { name: string; price: string; amount: string; total: string },
  existingNames: string[],
): NewPackCheck {
  const named = checkCalendarName(input.name, existingNames)
  if (!named.ok) return { ok: false, field: 'name', message: named.message }
  const name = named.name
  const price = num(input.price)
  const amount = num(input.amount)
  const total = num(input.total)

  if (price === null || price <= 0) return { ok: false, field: 'price', message: t('errors.priceMissing') }
  if (amount === null || amount <= 0) return { ok: false, field: 'amount', message: t('errors.amountMissing') }
  if (total === null || !Number.isInteger(total) || total < 1)
    return { ok: false, field: 'total', message: t('errors.sessionsNotWhole') }
  return { ok: true, name, price, amount, total }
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
