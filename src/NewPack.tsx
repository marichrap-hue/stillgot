import { useRef, useState, type FormEvent } from 'react'
import { ErrorText, Field, SubmitButton, type FieldErrorState } from './Auth'
import { CheckNumbers } from './CheckNumbers'
import { CURRENCIES } from './currencies'
import { friendlyError } from './errors'
import { t } from './i18n'
import { applyPopup, closePopup, emptyForm, leaveField, type NumberField, type Popup } from './packNumbers'
import { supabase } from './supabase'
import { validateNewPack, type NewPackField } from './validateNewPack'

// Новий календар = новий пакет занять: назва, ціна заняття, сума, кількість, коли оплачено.
// Форма в тому ж стилі, що вхід: поля з лінією знизу, чорна плашка-кнопка.
//
// Ціна заняття, сума й кількість рахуються одна від одної, коли людина виходить з поля
// (правила — у packNumbers.ts): 750 і 10 → ціна 75; змінили кількість на 12 → ціна 62.5, сума лишається.
// Дробова кількість занять у форму не йде: відкривається вікно CheckNumbers.

type FieldName = NewPackField | 'form'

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
  const [nums, setNums] = useState(emptyForm)
  const [popup, setPopup] = useState<Popup | null>(null)
  const amountRef = useRef<HTMLInputElement>(null)
  const priceRef = useRef<HTMLInputElement>(null)
  const sessionsRef = useRef<HTMLInputElement>(null)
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

  const type = (field: NumberField) => (v: string) => setNums((n) => ({ ...n, [field]: v }))
  // Вийшли з поля: рахуємо; дріб занять — відкриваємо вікно.
  const leave = (field: NumberField) => () => {
    if (popup) return
    const r = leaveField(nums, field)
    setNums(r.form)
    if (r.popup) setPopup(r.popup)
  }
  const closeDialog = (next: typeof nums) => {
    const from = popup!.from
    setNums(next)
    setPopup(null)
    // Після вікна фокус повертається в поле, з якого людина вийшла (коли вікно вже закрилось).
    const input = { amount: amountRef, price: priceRef, sessions: sessionsRef }[from]
    setTimeout(() => input.current?.focus())
  }

  const errorFor = (f: FieldName): FieldErrorState => ({
    invalid: error?.field === f,
    message: error?.field === f ? error.message : undefined,
  })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (popup) return
    // «Create calendar» теж означає «вийшли з поля»: спершу рахуємо.
    let current = nums
    for (const field of ['amount', 'price', 'sessions'] as const) {
      const r = leaveField(current, field)
      current = r.form
      if (r.popup) {
        setNums(current)
        return setPopup(r.popup)
      }
    }
    setNums(current)
    const { price, amount, sessions: total } = current
    const check = validateNewPack({ name, price, amount, total }, existingNames)
    if (!check.ok) return setError({ field: check.field, message: check.message })

    setBusy(true)
    const { data, error: dbError } = await supabase
      .from('packs')
      .insert({ name: check.name, total: check.total, amount: check.amount, currency, paid_on: paidOn || null })
      .select('id')
      .single()
    setBusy(false)
    if (dbError) return setError({ field: 'form', message: friendlyError(dbError) })
    onCreated(data.id)
  }

  return (
    <>
      <form className="flex w-full max-w-md flex-col gap-8" onSubmit={submit}>
        <Field
          label="Name"
          type="text"
          value={name}
          onChange={setName}
          hint="Yoga, English…"
          error={errorFor('name')}
        />
        <Field
          label={t('newCalendar.pricePerSession')}
          type="text"
          inputMode="decimal"
          value={nums.price}
          onChange={type('price')}
          onBlur={leave('price')}
          inputRef={priceRef}
          error={errorFor('price')}
        />
        {/* Сума, кількість і валюта — одним рядком. */}
        <div className="flex items-start gap-6">
          <div className="min-w-0 flex-1">
            <Field
              label={t('newCalendar.amount')}
              type="text"
              inputMode="decimal"
              value={nums.amount}
              onChange={type('amount')}
              onBlur={leave('amount')}
              inputRef={amountRef}
              error={errorFor('amount')}
            />
          </div>
          <div className="w-24 min-w-0">
            <Field
              label={t('newCalendar.sessions')}
              type="text"
              inputMode="numeric"
              value={nums.sessions}
              onChange={type('sessions')}
              onBlur={leave('sessions')}
              inputRef={sessionsRef}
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
      {popup && (
        <CheckNumbers
          popup={popup}
          onChange={setPopup}
          onApply={() => closeDialog(applyPopup(nums, popup))}
          onClose={() => closeDialog(closePopup(nums))}
        />
      )}
    </>
  )
}
