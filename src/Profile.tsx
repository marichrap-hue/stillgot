import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { ChevronDown, ChevronUp, Close } from 'pixelarticons/react'
import { ErrorText, Field, PasswordField, SubmitButton } from './Auth'
import { CURRENCIES } from './currencies'
import { friendlyError } from './errors'
import { t } from './i18n'
import { supabase } from './supabase'

// Профіль — спливаюче вікно під іконкою профілю (як меню облікового запису Google),
// у нашому стилі: біле, чорна рамка, рядки під чорними лініями, без заокруглень і тіней.
// Рядок розгортає свою форму просто у вікні; відкритий лише один. Закривається ✕,
// клавішею Esc або кліком поза вікном. З'являється й зникає плавно.

type Row = 'email' | 'password' | 'currency' | 'delete'

export function ProfileMenu({ user, open, onClose }: { user: User; open: boolean; onClose: () => void }) {
  const [row, setRow] = useState<Row | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const currency = (user.user_metadata?.currency as string | undefined) ?? 'EUR'

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    // Клік поза вікном закриває; клік по самій іконці профілю обробляє вона сама.
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (ref.current?.contains(t) || ref.current?.parentElement?.contains(t)) return
      onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open, onClose])

  const toggle = (r: Row) => setRow((cur) => (cur === r ? null : r))

  return (
    <div
      ref={ref}
      inert={!open}
      className={`absolute top-full right-0 z-20 mt-2 w-[24rem] max-w-[calc(100vw-3rem)] border border-ink bg-paper text-ink transition-[opacity,translate] duration-200 ease-out ${
        open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
      }`}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <span className="truncate text-sm">{user.email}</span>
        <button type="button" onClick={onClose} aria-label="Close profile">
          <Close />
        </button>
      </div>
      <MenuRow label="Change email" open={row === 'email'} onToggle={() => toggle('email')}>
        <EmailForm current={user.email ?? ''} />
      </MenuRow>
      <MenuRow label="Change password" open={row === 'password'} onToggle={() => toggle('password')}>
        <PasswordForm />
      </MenuRow>
      <MenuRow label="Default currency" value={currency} open={row === 'currency'} onToggle={() => toggle('currency')}>
        <CurrencyForm current={currency} />
      </MenuRow>
      <MenuRow label="Delete account" open={row === 'delete'} onToggle={() => toggle('delete')}>
        <DeleteAccount />
      </MenuRow>
    </div>
  )
}

// Рядок меню: підпис зліва, значення справа (сіре), шеврон; під ним — розгорнута форма.
function MenuRow({
  label,
  value,
  open,
  onToggle,
  children,
}: {
  label: string
  value?: string
  open: boolean
  onToggle: () => void
  children: ReactNode
}) {
  return (
    <div className="border-t border-ink">
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3 text-left text-lg">
        <span className="flex-1">{label}</span>
        {value && <span className="text-sm text-muted">{value}</span>}
        {open ? <ChevronUp /> : <ChevronDown />}
      </button>
      {open && <div className="px-4 pt-2 pb-6">{children}</div>}
    </div>
  )
}

function Done({ children }: { children: ReactNode }) {
  return <p className="text-xs text-muted">{children}</p>
}

// Нова пошта змінюється лише після підтвердження за посиланням із листа.
// Помилка введення (та сама пошта) — під полем; помилка сервера — над кнопкою, поле не червоне.
function EmailForm({ current }: { current: string }) {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setFieldError(null)
    setFormError(null)
    setSentTo(null)
    const next = email.trim()
    if (next.toLowerCase() === current.toLowerCase()) return setFieldError(t('errors.sameEmail'))
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ email: next }, { emailRedirectTo: window.location.origin })
    setBusy(false)
    if (error) return setFormError(friendlyError(error))
    setSentTo(next)
  }

  return (
    <form className="flex flex-col gap-8" onSubmit={submit}>
      <Field
        label="New email"
        type="email"
        value={email}
        onChange={setEmail}
        autoComplete="email"
        error={{ invalid: !!fieldError, message: fieldError ?? undefined }}
      />
      <ErrorText error={formError} />
      <SubmitButton busy={busy}>Change email</SubmitButton>
      {sentTo && <Done>We sent a confirmation link to {sentTo}. Your email changes once you open it.</Done>}
    </form>
  )
}

function PasswordForm() {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setFieldError(null)
    setFormError(null)
    setSaved(false)
    if (password.length < 8) return setFieldError(t('errors.passwordTooShort'))
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) return setFormError(friendlyError(error))
    setPassword('')
    setSaved(true)
  }

  return (
    <form className="flex flex-col gap-8" onSubmit={submit}>
      <PasswordField
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        hint="At least 8 characters"
        error={{ invalid: !!fieldError, message: fieldError ?? undefined }}
      />
      <ErrorText error={formError} />
      <SubmitButton busy={busy}>Save password</SubmitButton>
      {saved && <Done>Password changed.</Done>}
    </form>
  )
}

// Валюта, яка одразу стоїть у формі нового календаря. Зберігається в даних користувача.
function CurrencyForm({ current }: { current: string }) {
  const [currency, setCurrency] = useState(current)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaved(false)
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ data: { currency } })
    setBusy(false)
    if (error) return setError(friendlyError(error))
    setSaved(true)
  }

  return (
    <form className="flex flex-col gap-8" onSubmit={submit}>
      <label className="flex flex-col gap-1">
        <span className="text-xs">Default currency</span>
        <select
          value={currency}
          onChange={(e) => {
            setCurrency(e.target.value)
            setSaved(false)
          }}
          className="border-b border-ink bg-transparent py-1 text-2xl outline-none"
        >
          {CURRENCIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <ErrorText error={error} />
      <SubmitButton busy={busy}>Save currency</SubmitButton>
      {saved && <Done>Saved. New calendars start with {currency}.</Done>}
    </form>
  )
}

// Видалення — у два кроки: спершу пояснення і питання, потім червона кнопка.
function DeleteAccount() {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    const { error } = await supabase.rpc('delete_my_account')
    if (error) {
      setBusy(false)
      return setError(friendlyError(error))
    }
    // Обліковий запис видалено — прибираємо сесію з браузера, з'явиться екран входу.
    await supabase.auth.signOut({ scope: 'local' })
  }

  return (
    <div className="flex flex-col gap-8">
      <p className="text-sm">{t('profile.deleteWarning')}</p>
      {!asking ? (
        <button type="button" onClick={() => setAsking(true)} className="self-start text-sm underline underline-offset-4">
          Delete account
        </button>
      ) : (
        <div className="flex flex-col gap-4">
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="flex items-center justify-between bg-error p-2 text-lg text-paper disabled:opacity-60"
          >
            {busy ? 'Wait…' : 'Delete my account for good'}
          </button>
          <button
            type="button"
            onClick={() => setAsking(false)}
            className="self-start text-sm underline underline-offset-4"
          >
            Cancel
          </button>
        </div>
      )}
      <ErrorText error={error} />
    </div>
  )
}
