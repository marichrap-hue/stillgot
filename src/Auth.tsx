import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, Eye, EyeOff } from 'pixelarticons/react'
import { supabase } from './supabase'

// Вхід і реєстрація — у стилі календаря: ті самі шторки (сіра / біла, підпис боком),
// велика назва справа, чорна лінія під нею, чорна плашка-кнопка.

type Tab = 'login' | 'signup'
type LoginView = 'form' | 'forgot' | 'reset-sent'

const TABS: { id: Tab; name: string }[] = [
  { id: 'login', name: 'Log in' },
  { id: 'signup', name: 'Sign up' },
]

export function AuthScreen() {
  const [tab, setTab] = useState<Tab>('login')

  return (
    <main className="flex h-full flex-col md:flex-row">
      {TABS.map((t, i) => {
        const open = t.id === tab
        const bg = i % 2 === 0 ? 'bg-strip' : 'bg-paper'
        return (
          <section
            key={t.id}
            className={`${bg} flex min-h-0 min-w-0 overflow-hidden transition-[flex-grow,flex-basis] duration-500 ease-in-out ${
              open ? 'flex-1' : 'h-14 flex-none cursor-pointer md:h-auto md:w-14'
            }`}
            onClick={open ? undefined : () => setTab(t.id)}
          >
            {open ? (
              t.id === 'login' ? <LoginCurtain /> : <SignupCurtain />
            ) : (
              <button
                type="button"
                className="flex h-full w-full items-center px-4 text-left text-xl md:justify-center md:px-0 md:py-6 md:[writing-mode:vertical-rl]"
              >
                {t.name}
              </button>
            )}
          </section>
        )
      })}
    </main>
  )
}

// Відкрита шторка: лого зліва вгорі, назва справа, під лінією — вміст.
export function AuthCurtain({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-0 min-w-[320px] flex-1 flex-col overflow-auto px-6 pb-6">
      <div className="flex items-center py-2">
        <span className="text-xs">Stillgot</span>
      </div>
      <header className="flex justify-end py-1">
        <h1 className="text-right text-6xl leading-[1.15] md:text-8xl md:leading-[1.15]">{title}</h1>
      </header>
      <div className="flex flex-1 flex-col border-t border-ink pt-10">
        <div className="flex w-full max-w-md flex-col gap-8">{children}</div>
      </div>
    </div>
  )
}

function LoginCurtain() {
  const [view, setView] = useState<LoginView>('form')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { busy, run, emailError, passwordError, formError } = useAction()

  if (view === 'reset-sent') {
    return (
      <AuthCurtain title="Check your email">
        <Note>
          We sent a link to <b className="font-normal underline">{email}</b>. Open it to set a new password.
        </Note>
        <TextButton onClick={() => setView('form')}>Back to log in</TextButton>
      </AuthCurtain>
    )
  }

  if (view === 'forgot') {
    return (
      <AuthCurtain title="Reset password">
        <form
          className="flex flex-col gap-8"
          onSubmit={(e) =>
            run(e, async () => {
              const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin,
              })
              if (error) throw error
              setView('reset-sent')
            })
          }
        >
          <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" error={emailError} />
          <ErrorText error={formError} />
          <SubmitButton busy={busy}>Send link</SubmitButton>
        </form>
        <TextButton onClick={() => setView('form')}>Back to log in</TextButton>
      </AuthCurtain>
    )
  }

  return (
    <AuthCurtain title="Log in">
      <form
        className="flex flex-col gap-8"
        onSubmit={(e) =>
          run(e, async () => {
            const { error } = await supabase.auth.signInWithPassword({ email, password })
            if (error) throw error
          })
        }
      >
        <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" error={emailError} />
        <PasswordField value={password} onChange={setPassword} autoComplete="current-password" error={passwordError} />
        <ErrorText error={formError} />
        <SubmitButton busy={busy}>Log in</SubmitButton>
      </form>
      <TextButton onClick={() => setView('forgot')}>Forgot password?</TextButton>
    </AuthCurtain>
  )
}

function SignupCurtain() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [sent, setSent] = useState(false)
  const { busy, run, emailError, passwordError, formError } = useAction()

  if (sent) {
    return (
      <AuthCurtain title="Check your email">
        <Note>
          We sent a link to <b className="font-normal underline">{email}</b>. Open it to confirm your account,
          then log in.
        </Note>
      </AuthCurtain>
    )
  }

  return (
    <AuthCurtain title="Sign up">
      <form
        className="flex flex-col gap-8"
        onSubmit={(e) =>
          run(e, async () => {
            if (password.length < 8) throw new FieldError('password', 'Password must be at least 8 characters.')
            const { error } = await supabase.auth.signUp({
              email,
              password,
              options: { emailRedirectTo: window.location.origin },
            })
            if (error) throw error
            setSent(true)
          })
        }
      >
        <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" error={emailError} />
        <PasswordField value={password} onChange={setPassword} autoComplete="new-password" hint="At least 8 characters" error={passwordError} />
        <ErrorText error={formError} />
        <SubmitButton busy={busy}>Create account</SubmitButton>
      </form>
    </AuthCurtain>
  )
}

// Новий пароль — після переходу за посиланням із листа «Reset password».
export function NewPasswordScreen({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('')
  const { busy, run, passwordError, formError } = useAction()

  return (
    <main className="flex h-full bg-strip">
      <AuthCurtain title="New password">
        <form
          className="flex flex-col gap-8"
          onSubmit={(e) =>
            run(e, async () => {
              if (password.length < 8) throw new FieldError('password', 'Password must be at least 8 characters.')
              const { error } = await supabase.auth.updateUser({ password })
              if (error) throw error
              onDone()
            })
          }
        >
          <PasswordField value={password} onChange={setPassword} autoComplete="new-password" hint="At least 8 characters" error={passwordError} />
          <ErrorText error={formError} />
          <SubmitButton busy={busy}>Save password</SubmitButton>
        </form>
      </AuthCurtain>
    </main>
  )
}

// ——— дрібні частини ———

// Помилка прив'язана до поля: підсвічується саме воно, текст — під ним.
// 'both' — коли сервер не каже, що саме не так (пошта чи пароль): червоні обидва, текст під паролем.
type ErrorField = 'email' | 'password' | 'both' | 'form'
interface FormError {
  field: ErrorField
  message: string
}

class FieldError extends Error {
  field: ErrorField
  constructor(field: ErrorField, message: string) {
    super(message)
    this.field = field
  }
}

// Відповіді Supabase → поле і зрозумілий текст.
function toFormError(err: unknown): FormError {
  if (err instanceof FieldError) return { field: err.field, message: err.message }
  const raw = err instanceof Error ? err.message : String(err)
  const m = raw.toLowerCase()
  if (m.includes('invalid login credentials')) return { field: 'both', message: 'Wrong email or password.' }
  if (m.includes('email not confirmed')) return { field: 'email', message: 'Email not confirmed yet — open the link we sent you.' }
  if (m.includes('already registered')) return { field: 'email', message: 'This email is already registered. Log in instead.' }
  if (m.includes('email')) return { field: 'email', message: raw }
  if (m.includes('password')) return { field: 'password', message: raw }
  return { field: 'form', message: raw }
}

function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<FormError | null>(null)
  const run = async (e: FormEvent, fn: () => Promise<void>) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await fn()
    } catch (err) {
      setError(toFormError(err))
    } finally {
      setBusy(false)
    }
  }
  // Для поля: { invalid, message } — message лише там, де текст має стояти.
  const emailError = {
    invalid: error?.field === 'email' || error?.field === 'both',
    message: error?.field === 'email' ? error.message : undefined,
  }
  const passwordError = {
    invalid: error?.field === 'password' || error?.field === 'both',
    message: error?.field === 'password' || error?.field === 'both' ? error.message : undefined,
  }
  const formError = error?.field === 'form' ? error.message : null
  return { busy, run, emailError, passwordError, formError }
}

export interface FieldErrorState {
  invalid: boolean
  message?: string
}

// Поле — як рядок календаря: підпис дрібно зверху, значення великим, чорна лінія знизу.
export function Field({
  label,
  type,
  value,
  onChange,
  autoComplete,
  hint,
  suffix,
  error,
  required = true,
  inputMode,
}: {
  required?: boolean
  inputMode?: 'numeric' | 'decimal'
  label: string
  type: string
  value: string
  onChange: (v: string) => void
  autoComplete?: string
  hint?: string
  suffix?: ReactNode
  error?: FieldErrorState
}) {
  const invalid = error?.invalid ?? false
  return (
    <label className="flex flex-col gap-1">
      <span className={`flex justify-between text-xs ${invalid ? 'text-error' : ''}`}>
        <span>{label}</span>
        {hint && <span className={invalid ? '' : 'text-muted'}>{hint}</span>}
      </span>
      <span className={`flex items-center gap-2 border-b ${invalid ? 'border-error' : 'border-ink'}`}>
        <input
          aria-invalid={invalid}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required={required}
          inputMode={inputMode}
          className="min-w-0 flex-1 bg-transparent py-1 text-2xl outline-none"
        />
        {suffix}
      </span>
      {error?.message && <span className="text-xs text-error">{error.message}</span>}
    </label>
  )
}

function PasswordField({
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
      type={shown ? 'text' : 'password'}
      value={value}
      onChange={onChange}
      autoComplete={autoComplete}
      hint={hint}
      error={error}
      suffix={
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
        >
          {shown ? <EyeOff /> : <Eye />}
        </button>
      }
    />
  )
}

// Кнопка — та сама чорна плашка, що «8 Paid» у календарі.
export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="flex items-center justify-between bg-ink p-2 text-lg text-paper disabled:opacity-60"
    >
      <span>{busy ? 'Wait…' : children}</span>
      <ArrowRight />
    </button>
  )
}

function TextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="self-start text-sm underline underline-offset-4">
      {children}
    </button>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="text-lg">{children}</p>
}

export function ErrorText({ error }: { error: string | null }) {
  if (!error) return null
  return <p className="text-xs text-error">{error}</p>
}
