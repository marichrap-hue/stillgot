import { useId, useRef, useState, type ReactNode, type Ref } from 'react'
import { Calendar, ChevronDown, Clock, Close, Eye, EyeOff } from 'pixelarticons/react'
import { IconButton } from './Button'
import { t } from './i18n'

// Поле (spec «Kit by the standards», components.md): підпис зверху, рамка, повідомлення знизу.
// Стани: порожнє, заповнене, у фокусі, з помилкою — однакові в тексту, числа, пароля, дати, часу і списку.

export interface FieldErrorState {
  invalid: boolean
  message?: string
}

// Рамка поля: заввишки з кнопку, без заливки: фон той, на якому поле стоїть. Чорна — поки фокус у самому полі, а не на його іконці.
export function Frame({ invalid = false, children }: { invalid?: boolean; children: ReactNode }) {
  return (
    <span
      className={`relative flex h-10 items-center gap-2 rounded-control border px-2 type-body-large ${
        invalid ? 'border-error' : 'border-field has-[input:focus,select:focus]:border-strong'
      }`}
    >
      {children}
    </span>
  )
}

const INPUT = 'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-secondary'

// Підпис: сірий, у фокусі чорний, з помилкою червоний. Підказка праворуч завжди сіра.
function Label({ id, invalid = false, hint, children }: { id?: string; invalid?: boolean; hint?: string; children: string }) {
  return (
    <span id={id} className="flex justify-between type-caption text-secondary">
      <span className={invalid ? 'text-error' : 'group-has-[input:focus,select:focus]:text-primary'}>{children}</span>
      {hint && <span>{hint}</span>}
    </span>
  )
}

export function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  hint,
  suffix,
  error,
  required = true,
  inputMode,
  onBlur,
  inputRef,
}: {
  label: string
  type: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  autoComplete?: string
  hint?: string
  suffix?: ReactNode
  error?: FieldErrorState
  required?: boolean
  inputMode?: 'numeric' | 'decimal'
  onBlur?: () => void
  inputRef?: Ref<HTMLInputElement>
}) {
  const invalid = error?.invalid ?? false
  const id = useId()
  return (
    <label className="group flex flex-col gap-1">
      <Label id={id} invalid={invalid} hint={hint}>
        {label}
      </Label>
      <Frame invalid={invalid}>
        <input
          aria-invalid={invalid}
          // Іконки стоять усередині підпису — без цього їхні назви потрапляли б у назву поля.
          aria-labelledby={type === 'date' || type === 'time' ? id : undefined}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          ref={inputRef}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          inputMode={inputMode}
          // Порожні дата й час показують свій формат — він сірий, як підказка.
          className={`${INPUT} ${invalid ? 'text-error' : value ? 'text-primary' : 'text-secondary'}`}
        />
        {suffix}
      </Frame>
      {error?.message && <span className="type-caption text-error">{error.message}</span>}
    </label>
  )
}

// Список (валюта, календар): стрілка з нашого набору лежить поверх, натиск проходить крізь неї до списку.
export function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  children: ReactNode
}) {
  return (
    <label className="group flex min-w-0 flex-col gap-1">
      <Label>{label}</Label>
      <Frame>
        <select value={value} onChange={(e) => onChange(e.target.value)} className={`${INPUT} -mx-2 appearance-none truncate pr-10 pl-2`}>
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2" />
      </Frame>
    </label>
  )
}

export function PasswordField({
  value,
  onChange,
  autoComplete,
  hint,
  error,
}: {
  value: string
  onChange: (v: string) => void
  autoComplete: string
  hint?: string
  error?: FieldErrorState
}) {
  const [shown, setShown] = useState(false)
  return (
    <Field
      label="Password"
      placeholder={t('field.enterPassword')}
      type={shown ? 'text' : 'password'}
      value={value}
      onChange={onChange}
      autoComplete={autoComplete}
      hint={hint}
      error={error}
      suffix={
        <IconButton
          area="tight"
          onClick={() => setShown((s) => !s)}
          label={shown ? 'Hide password' : 'Show password'}
        >
          {shown ? <EyeOff /> : <Eye />}
        </IconButton>
      }
    />
  )
}

// Вибір дати чи часу — вікно самого браузера.
function openPicker(input: HTMLInputElement | null) {
  try {
    input?.showPicker()
  } catch {
    input?.focus() // старий браузер без showPicker
  }
}

// Поле дати: хрестик стирає дату (лише поки вона є), календарик відкриває вибір дати браузера.
// Власну іконку браузера сховано (у index.css), щоб поле всюди мало однаковий вигляд.
export function DateField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string
  hint?: string
  value: string // YYYY-MM-DD або ''
  onChange: (v: string) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const choose = useRef<HTMLButtonElement>(null)
  return (
    <Field
      label={label}
      type="date"
      value={value}
      onChange={onChange}
      hint={hint}
      required={false}
      inputRef={input}
      suffix={
        <>
          {value && (
            <IconButton
              area="tight"
              label={t('newCalendar.clearDate')}
              onClick={() => {
                onChange('')
                // Не в саме поле: на телефоні фокус у ньому може одразу відкрити вибір дати.
                choose.current?.focus()
              }}
            >
              <Close />
            </IconButton>
          )}
          <IconButton area="tight" ref={choose} label={t('newCalendar.chooseDate')} onClick={() => openPicker(input.current)}>
            <Calendar />
          </IconButton>
        </>
      }
    />
  )
}

// Поле часу: годинник відкриває вибір часу браузера.
export function TimeField({
  label,
  hint,
  value,
  onChange,
  invalid = false,
}: {
  label: string
  hint?: string
  value: string // HH:MM або ''
  onChange: (v: string) => void
  invalid?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <Field
      label={label}
      type="time"
      value={value}
      onChange={onChange}
      hint={hint}
      required={false}
      error={{ invalid }}
      inputRef={input}
      suffix={
        <IconButton area="tight" label={t('field.chooseTime')} onClick={() => openPicker(input.current)}>
          <Clock />
        </IconButton>
      }
    />
  )
}

export function ErrorText({ error }: { error: string | null }) {
  if (!error) return null
  return <p className="type-caption text-error">{error}</p>
}
