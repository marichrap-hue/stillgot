import { useRef, useState, type FormEvent } from 'react'
import { DateField, ErrorText, Field, SubmitButton, type FieldErrorState } from './Auth'
import { CheckNumbers } from './CheckNumbers'
import { CURRENCIES } from './currencies'
import { friendlyError } from './errors'
import { t } from './i18n'
import { applyPopup, closePopup, emptyForm, leaveField, type Popup } from './packNumbers'
import { supabase } from './supabase'
import { NUMBER_FIELDS, NUMBER_LOOK, validateNewPack, type NewPackField, type NumberField } from './validateNewPack'

// Новий календар = новий пакет занять: назва, ціна заняття, кількість, сума, валюта, коли оплачено.
// Форма в тому ж стилі, що вхід: поля з лінією знизу, чорна плашка-кнопка.
//
// Ціна заняття, сума й кількість рахуються одна від одної, коли людина виходить з поля
// (правила — у packNumbers.ts): 750 і 10 → ціна 75; змінили кількість на 12 → ціна 62.5, сума лишається.
// Дробова кількість занять у форму не йде: відкривається вікно CheckNumbers.

type FieldName = NewPackField | 'form'

export function NewPackForm({
  today,
  existingNames,
  onCreated,
  defaultCurrency,
}: {
  today: string // YYYY-MM-DD
  defaultCurrency: string
  existingNames: string[]
  onCreated: (id: string) => void
}) {
  const [name, setName] = useState('')
  const [nums, setNums] = useState(emptyForm)
  const [popup, setPopup] = useState<Popup | null>(null)
  const inputs = {
    price: useRef<HTMLInputElement>(null),
    sessions: useRef<HTMLInputElement>(null),
    amount: useRef<HTMLInputElement>(null),
  }
  const [currency, setCurrency] = useState(defaultCurrency)
  const [lastDefault, setLastDefault] = useState(defaultCurrency)
  if (defaultCurrency !== lastDefault) {
    setLastDefault(defaultCurrency)
    setCurrency(defaultCurrency)
  }
  // Дата оплати: поки її не чіпали (null) — сьогодні; змінену чи стерту ('') не замінюємо.
  // Вона необов'язкова: календар можна створити й до оплати.
  const [ownPaidOn, setOwnPaidOn] = useState<string | null>(null)
  const paidOn = ownPaidOn ?? today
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
    setTimeout(() => inputs[from].current?.focus())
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
    const { price, sessions, amount } = current
    const check = validateNewPack({ name, price, sessions, amount }, existingNames)
    if (!check.ok) return setError({ field: check.field, message: check.message })

    setBusy(true)
    const { data, error: dbError } = await supabase
      .from('packs')
      .insert({ name: check.name, total: check.sessions, amount: check.amount, currency, paid_on: paidOn || null })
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
        {/* Два рядки по два поля: числа в порядку NUMBER_FIELDS, за ними валюта. */}
        <div className="grid grid-cols-[minmax(0,1fr)_6rem] items-start gap-x-6 gap-y-8">
          {NUMBER_FIELDS.map((field) => (
            <Field
              key={field}
              label={t(NUMBER_LOOK[field].label)}
              type="text"
              inputMode={NUMBER_LOOK[field].inputMode}
              value={nums[field]}
              onChange={type(field)}
              onBlur={leave(field)}
              inputRef={inputs[field]}
              error={errorFor(field)}
            />
          ))}
          <label className="flex min-w-0 flex-col gap-1">
            <span className="text-xs">Currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="border-b border-strong bg-transparent py-1 text-2xl outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        {/* Дата оплати — останньою, над кнопкою. */}
        <DateField label="Paid on" value={paidOn} onChange={setOwnPaidOn} hint="Optional" />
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
