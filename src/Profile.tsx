import { useState, type FormEvent, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { Close, Logout } from 'pixelarticons/react'
import { ErrorText, Field, PasswordField, SubmitButton } from './Auth'
import { CURRENCIES } from './NewPack'
import { supabase } from './supabase'

// Профіль — загальні налаштування облікового запису. Виїжджає справа поверх календарів
// (календарі під ним лишаються як були) і так само від'їжджає.
// Стиль — як у календаря: лого зліва, велика назва справа, блоки під чорними лініями.

export function ProfileScreen({ user, open, onClose }: { user: User; open: boolean; onClose: () => void }) {
  return (
    <div
      inert={!open}
      className={`fixed inset-0 z-10 flex bg-paper transition-transform duration-500 ease-in-out ${
        open ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="flex min-h-0 min-w-[320px] flex-1 flex-col overflow-auto px-6 pb-6">
        <div className="flex items-center justify-between py-2">
          <button type="button" onClick={onClose} className="text-xs">
            Stillgot
          </button>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => supabase.auth.signOut()} aria-label="Log out">
              <Logout />
            </button>
            <button type="button" onClick={onClose} aria-label="Close profile">
              <Close />
            </button>
          </div>
        </div>
        <header className="flex justify-end py-1">
          <h1 className="text-right text-6xl leading-[1.15] md:text-8xl md:leading-[1.15]">Profile</h1>
        </header>

        {/* Блоки по два в ряд, кожен під своєю чорною лінією. */}
        <div className="grid gap-x-10 md:grid-cols-2">
          <Block title="Email">
            <EmailForm current={user.email ?? ''} />
          </Block>
          <Block title="Password">
            <PasswordForm />
          </Block>
          <Block title="Default currency">
            <CurrencyForm current={(user.user_metadata?.currency as string | undefined) ?? 'EUR'} />
          </Block>
          <Block title="Delete account">
            <DeleteAccount />
          </Block>
        </div>
      </div>
    </div>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t border-ink pt-4 pb-10">
      <h2 className="text-xs">{title}</h2>
      <div className="w-full max-w-md">{children}</div>
    </section>
  )
}

function Done({ children }: { children: ReactNode }) {
  return <p className="text-xs text-muted">{children}</p>
}

// Нова пошта змінюється лише після підтвердження за посиланням із листа.
function EmailForm({ current }: { current: string }) {
  const [email, setEmail] = useState(current)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSentTo(null)
    const next = email.trim()
    if (next.toLowerCase() === current.toLowerCase()) return setError('This is already your email.')
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ email: next }, { emailRedirectTo: window.location.origin })
    setBusy(false)
    if (error) return setError(error.message)
    setSentTo(next)
  }

  return (
    <form className="flex flex-col gap-8" onSubmit={submit}>
      <Field
        label="Email"
        type="email"
        value={email}
        onChange={setEmail}
        autoComplete="email"
        error={{ invalid: !!error, message: error ?? undefined }}
      />
      <SubmitButton busy={busy}>Change email</SubmitButton>
      {sentTo && <Done>We sent a confirmation link to {sentTo}. Your email changes once you open it.</Done>}
    </form>
  )
}

function PasswordForm() {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaved(false)
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) return setError(error.message)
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
        error={{ invalid: !!error, message: error ?? undefined }}
      />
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
    if (error) return setError(error.message)
    setSaved(true)
  }

  return (
    <form className="flex flex-col gap-8" onSubmit={submit}>
      <label className="flex flex-col gap-1">
        <span className="text-xs">Currency for new calendars</span>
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
      return setError(error.message)
    }
    // Обліковий запис видалено — прибираємо сесію з браузера, з'явиться екран входу.
    await supabase.auth.signOut({ scope: 'local' })
  }

  return (
    <div className="flex flex-col gap-8">
      <p className="text-lg">All your calendars and classes are deleted with the account. This can't be undone.</p>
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
