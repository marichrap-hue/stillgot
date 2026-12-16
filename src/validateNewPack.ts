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
  const name = input.name.trim()
  const price = num(input.price)
  const amount = num(input.amount)
  const total = num(input.total)

  if (!name) return { ok: false, field: 'name', message: t('errors.calendarNameMissing') }
  if (existingNames.some((x) => x.toLowerCase() === name.toLowerCase()))
    return { ok: false, field: 'name', message: t('errors.calendarNameTaken') }
  if (price === null || price <= 0) return { ok: false, field: 'price', message: t('errors.priceMissing') }
  if (amount === null || amount <= 0) return { ok: false, field: 'amount', message: t('errors.amountMissing') }
  if (total === null || !Number.isInteger(total) || total < 1)
    return { ok: false, field: 'total', message: t('errors.sessionsNotWhole') }
  return { ok: true, name, price, amount, total }
}

// Число з поля: кома як крапка; порожнє чи не число — null.
export function num(v: string): number | null {
  if (v.trim() === '') return null
  const n = Number(v.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}
