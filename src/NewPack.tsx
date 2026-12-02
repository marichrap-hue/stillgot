import { useState, type FormEvent } from 'react'
import { ErrorText, Field, SubmitButton, type FieldErrorState } from './Auth'
import { supabase } from './supabase'

// Новий календар = новий пакет занять: назва, ціна заняття, сума, кількість, коли оплачено.
// Форма в тому ж стилі, що вхід: поля з лінією знизу, чорна плашка-кнопка.
//
// Ціна заняття, сума й кількість рахуються одна від одної: сума = кількість × ціна.
// Ціну вводить людина, сама вона не перераховується ніколи:
//   ціна 75, сума 750 → кількість 10; кількість змінили на 12 → сума стала 900.

export const CURRENCIES = ['EUR', 'USD', 'UAH', 'GBP', 'PLN', 'CHF', 'CAD']

type FieldName = 'name' | 'price' | 'amount' | 'total' | 'form'

export function NewPackForm({
  existingNames,
  onCreated,
  defaultCurrency,
}: {
  defaultCurrency: string
  existingNames: string[]
  onCreated: (id: string) => void
}) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [amount, setAmount] = useState('')
  const [total, setTotal] = useState('')
  // Валюта за замовчуванням — з профілю; змінили в профілі — форма підхоплює.
  const [currency, setCurrency] = useState(defaultCurrency)
  const [lastDefault, setLastDefault] = useState(defaultCurrency)
  if (defaultCurrency !== lastDefault) {
    setLastDefault(defaultCurrency)
    setCurrency(defaultCurrency)
  }
  // Дата оплати необов'язкова: наступний пакет часто платять, коли закінчились оплачені.
  const [paidOn, setPaidOn] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ field: FieldName; message: string } | null>(null)

  // Ціна змінилась: є кількість — рахуємо суму; немає — з суми рахуємо кількість.
  // Ціну, введену руками, ніколи не міняємо. Якщо ціну не вводили, а є сума і кількість,
  // ціна рахується з них (сума / кількість) і далі йде за ними, поки її не перепишуть руками.
  const [priceAuto, setPriceAuto] = useState(true)
  const autoPrice = (a: number | null, n: number | null) => {
    if (a !== null && n !== null && n > 0) setPrice(fmt(a / n))
    else setPrice('')
  }
  const onPrice = (v: string) => {
    setPrice(v)
    setPriceAuto(v.trim() === '')
    const p = num(v)
    if (p === null || p <= 0) return
    const n = num(total)
    const a = num(amount)
    if (n !== null) setAmount(fmt(n * p))
    else if (a !== null) setTotal(fmt(a / p))
  }
  const onAmount = (v: string) => {
    setAmount(v)
    const a = num(v)
    if (priceAuto) return autoPrice(a, num(total))
    const p = num(price)
    if (p !== null && p > 0 && a !== null) setTotal(fmt(a / p))
  }
  const onTotal = (v: string) => {
    setTotal(v)
    const n = num(v)
    if (priceAuto) return autoPrice(num(amount), n)
    const p = num(price)
    if (p !== null && p > 0 && n !== null) setAmount(fmt(n * p))
  }

  const errorFor = (f: FieldName): FieldErrorState => ({
    invalid: error?.field === f,
    message: error?.field === f ? error.message : undefined,
  })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const trimmed = name.trim()
    const p = num(price)
    const a = num(amount)
    const n = num(total)

    if (!trimmed) return setError({ field: 'name', message: 'Give the calendar a name.' })
    if (existingNames.some((x) => x.toLowerCase() === trimmed.toLowerCase()))
      return setError({ field: 'name', message: 'You already have a calendar with this name.' })
    if (p === null || p <= 0) return setError({ field: 'price', message: 'Enter the price of one class, e.g. 75.' })
    if (a === null || a <= 0) return setError({ field: 'amount', message: 'Enter the amount, e.g. 750.' })
    if (n === null || !Number.isInteger(n) || n < 1)
      return setError({ field: 'total', message: 'The amount does not split into whole classes at this price.' })

    setBusy(true)
    const { data, error: dbError } = await supabase
      .from('packs')
      .insert({ name: trimmed, total: n, amount: a, currency, paid_on: paidOn || null })
      .select('id')
      .single()
    setBusy(false)
    if (dbError) return setError({ field: 'form', message: dbError.message })
    onCreated(data.id)
  }

  return (
    <form className="flex w-full max-w-md flex-col gap-8" onSubmit={submit}>
      <Field label="Name" type="text" value={name} onChange={setName} hint="Yoga, English…" error={errorFor('name')} />
      <Field
        label="Price per class"
        type="text"
        inputMode="decimal"
        value={price}
        onChange={onPrice}
        error={errorFor('price')}
      />
      {/* Сума, кількість і валюта — одним рядком. */}
      <div className="flex items-start gap-6">
        <div className="min-w-0 flex-1">
          <Field
            label="Amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={onAmount}
            error={errorFor('amount')}
          />
        </div>
        <div className="w-24 min-w-0">
          <Field
            label="Classes"
            type="text"
            inputMode="numeric"
            value={total}
            onChange={onTotal}
            error={errorFor('total')}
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

// Без хвоста нулів: 750, 37.5, 12.33.
function fmt(n: number) {
  return String(Math.round(n * 100) / 100)
}
