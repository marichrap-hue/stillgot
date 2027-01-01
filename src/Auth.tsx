import { useId, useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react'
import { ArrowRight, Calendar, Close, Eye, EyeOff } from 'pixelarticons/react'
import { CurtainRow } from './Curtains'
import { FieldError, toFormError, type FormError } from './errors'
import { t } from './i18n'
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
    <CurtainRow
      items={TABS.map((t, i) => ({
        id: t.id,
        label: t.name,
        bg: i % 2 === 0 ? 'on-grey' : 'on-light',
        body: t.id === 'login' ? <LoginCurtain /> : <SignupCurtain />,
      }))}
      openId={tab}
      onOpen={(id) => setTab(id as Tab)}
    />
  )
}

// Відкрита шторка: лого зліва вгорі, назва справа, під лінією — вміст.
function AuthCurtain({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-0 min-w-[320px] flex-1 flex-col overflow-auto px-6 pb-6">
      <div className="flex items-center py-2">
        <span className="type-caption">Stillgot</span>
      </div>
      <header className="flex justify-end py-1">
        <h1 className="max-w-full text-right wrap-break-word type-display">{title}</h1>
      </header>
      <div className="flex flex-1 flex-col border-t border-strong pt-10">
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
            if (password.length < 8) throw new FieldError('password', t('errors.passwordTooShort'))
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
    <main className="flex h-full on-grey">
      <AuthCurtain title="New password">
        <form
          className="flex flex-col gap-8"
          onSubmit={(e) =>
            run(e, async () => {
              if (password.length < 8) throw new FieldError('password', t('errors.passwordTooShort'))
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

// Відправка форми: зайнято, поки чекаємо сервер; помилка — біля свого поля або над кнопкою
// (куди саме — вирішує toFormError у errors.ts).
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

// Текст у полі вводу — однаковий усюди: у формах, вікнах і списках.
export const INPUT = 'bg-transparent py-1 type-body-large outline-none'

// Поле — як рядок календаря: підпис дрібно зверху, значення більшим, чорна лінія знизу.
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
  onBlur,
  inputRef,
}: {
  required?: boolean
  onBlur?: () => void
  inputRef?: Ref<HTMLInputElement>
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
  const id = useId()
  return (
    <label className="flex flex-col gap-1">
      <span id={id} className={`flex justify-between type-caption ${invalid ? 'text-error' : ''}`}>
        <span>{label}</span>
        {hint && <span className={invalid ? '' : 'text-secondary'}>{hint}</span>}
      </span>
      <span className={`flex items-center gap-2 border-b ${invalid ? 'border-error' : 'border-strong'}`}>
        <input
          aria-invalid={invalid}
          // Іконки поля дати стоять усередині підпису — без цього їхні назви потрапляли б у назву поля.
          aria-labelledby={type === 'date' ? id : undefined}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          ref={inputRef}
          autoComplete={autoComplete}
          required={required}
          inputMode={inputMode}
          className={`min-w-0 flex-1 ${INPUT}`}
        />
        {suffix}
      </span>
      {error?.message && <span className="type-caption text-error">{error.message}</span>}
    </label>
  )
}

// Список (валюта, календар) — той самий вигляд, що в Field.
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
    <label className="flex min-w-0 flex-col gap-1">
      <span className="type-caption">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`w-full border-b border-strong ${INPUT}`}>
        {children}
      </select>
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
  const openPicker = () => {
    try {
      input.current?.showPicker()
    } catch {
      input.current?.focus() // старий браузер без showPicker
    }
  }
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
            <button
              type="button"
              aria-label={t('newCalendar.clearDate')}
              onClick={() => {
                onChange('')
                // Не в саме поле: на телефоні фокус у ньому може одразу відкрити вибір дати.
                choose.current?.focus()
              }}
            >
              <Close />
            </button>
          )}
          <button ref={choose} type="button" aria-label={t('newCalendar.chooseDate')} onClick={openPicker}>
            <Calendar />
          </button>
        </>
      }
    />
  )
}

// Кнопка — та сама чорна плашка, що «8 Paid» у календарі.
const BUTTON = 'flex items-center justify-between bg-surface-inverse p-2 type-body-medium text-inverse disabled:bg-(--inactive) disabled:text-(color:--inactive-text)'

export function SubmitButton({
  busy,
  busyLabel = 'Wait…',
  disabled = false,
  children,
}: {
  busy: boolean
  disabled?: boolean
  busyLabel?: string
  children: ReactNode
}) {
  return (
    <button type="submit" disabled={busy || disabled} className={BUTTON}>
      <span>{busy ? busyLabel : children}</span>
      <ArrowRight />
    </button>
  )
}

// Та сама чорна кнопка, але не надсилає форму: перший крок видалення календаря чи облікового запису.
export function Button({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={BUTTON}>
      <span>{children}</span>
      <ArrowRight />
    </button>
  )
}

function TextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="self-start type-body-medium underline underline-offset-4">
      {children}
    </button>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="type-body-large">{children}</p>
}

export function ErrorText({ error }: { error: string | null }) {
  if (!error) return null
  return <p className="type-caption text-error">{error}</p>
}
