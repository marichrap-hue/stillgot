import { useState, type FormEvent } from 'react'
import { ErrorText, Field, SubmitButton, type FieldErrorState } from './Auth'
import { supabase } from './supabase'

// Новий календар = новий пакет занять: назва, скільки занять оплачено, коли, за скільки.
// Форма в тому ж стилі, що вхід: поля з лінією знизу, чорна плашка-кнопка.
//
// Кількість занять, ціна заняття і сума пов'язані: сума = заняття × ціна.
// Вписала кількість — сума порахується; вписала суму — порахується кількість (або ціна,
// якщо ціни ще немає). Ціну окремо не зберігаємо: вона = сума / кількість.

const CURRENCIES = ['EUR', 'USD', 'UAH', 'GBP', 'PLN', 'CHF', 'CAD']

type FieldName = 'name' | 'total' | 'price' | 'amount' | 'form'

export function NewPackForm({
  existingNames,
  onCreated,
}: {
  existingNames: string[]
  onCreated: (id: string) => void
}) {
  const [name, setName] = useState('')
  const [total, setTotal] = useState('')
  // Дата оплати необов'язкова: наступний пакет часто платять, коли закінчились оплачені.
  const [paidOn, setPaidOn] = useState('')
  const [price, setPrice] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('EUR')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ field: FieldName; message: string } | null>(null)

  const onTotal = (v: string) => {
    setTotal(v)
    const n = num(v)
    const p = num(price)
    if (n !== null && p !== null) setAmount(fmt(n * p))
  }
  const onPrice = (v: string) => {
    setPrice(v)
    const p = num(v)
    const n = num(total)
    const a = num(amount)
    if (p !== null && n !== null) setAmount(fmt(n * p))
    else if (p !== null && a !== null && p > 0) setTotal(fmt(a / p))
  }
  const onAmount = (v: string) => {
    setAmount(v)
    const a = num(v)
    const p = num(price)
    const n = num(total)
    if (a === null) return
    if (p !== null && p > 0) setTotal(fmt(a / p))
    else if (n !== null && n > 0) setPrice(fmt(a / n))
  }

  const errorFor = (f: FieldName): FieldErrorState => ({
    invalid: error?.field === f,
    message: error?.field === f ? error.message : undefined,
  })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const trimmed = name.trim()
    const count = Number(total)
    const money = amount.trim() === '' ? null : Number(amount.replace(',', '.'))

    if (!trimmed) return setError({ field: 'name', message: 'Give the calendar a name.' })
    if (existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase()))
      return setError({ field: 'name', message: 'You already have a calendar with this name.' })
    if (!Number.isInteger(count) || count < 1)
      return setError({
        field: 'total',
        message:
          total && price
            ? 'The amount does not split into whole classes at this price.'
            : 'Enter how many classes you paid for — a whole number.',
      })
    if (money !== null && (Number.isNaN(money) || money < 0))
      return setError({ field: 'amount', message: 'Enter the amount as a number, e.g. 120 or 120.50.' })

    setBusy(true)
    const { data, error: dbError } = await supabase
      .from('packs')
      .insert({
        name: trimmed,
        total: count,
        paid_on: paidOn || null,
        amount: money,
        currency: money === null ? null : currency,
      })
      .select('id')
      .single()
    setBusy(false)
    if (dbError) return setError({ field: 'form', message: dbError.message })
    onCreated(data.id)
  }

  return (
    <form className="flex w-full max-w-md flex-col gap-8" onSubmit={submit}>
      <Field label="Name" type="text" value={name} onChange={setName} hint="Yoga, English…" error={errorFor('name')} />
      {/* Кількість і ціна заняття — поруч; сума з валютою — рядком нижче. */}
      <div className="flex items-start gap-6">
        <div className="min-w-0 flex-1">
          <Field
            label="Classes paid"
            type="text"
            inputMode="numeric"
            value={total}
            onChange={onTotal}
            error={errorFor('total')}
          />
        </div>
        <div className="min-w-0 flex-1">
          <Field
            label="Price per class"
            type="text"
            inputMode="decimal"
            value={price}
            onChange={onPrice}
            hint="Optional"
            required={false}
            error={errorFor('price')}
          />
        </div>
      </div>
      <div className="flex items-start gap-6">
        <div className="min-w-0 flex-1">
          <Field
            label="Amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={onAmount}
            hint="Optional"
            required={false}
            error={errorFor('amount')}
          />
        </div>
        <label className="flex w-24 flex-col gap-1">
          <span className="text-xs">Currency</span>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="border-b border-ink bg-transparent py-1 text-2xl outline-none"
          >
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      {/* Дата оплати — останньою, над кнопкою. */}
      <Field label="Paid on" type="date" value={paidOn} onChange={setPaidOn} hint="Optional" required={false} />
      <ErrorText error={error?.field === 'form' ? error.message : null} />
      <SubmitButton busy={busy}>Create calendar</SubmitButton>
    </form>
  )
}

// Число з поля: кома як крапка; порожнє чи не число — null.
function num(v: string): number | null {
  if (v.trim() === '') return null
  const n = Number(v.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

// Без хвоста нулів: 1500, 37.5, 12.33.
function fmt(n: number) {
  return String(Math.round(n * 100) / 100)
}
