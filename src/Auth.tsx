import { useState, type FormEvent, type ReactNode } from 'react'
import { Button, TextAction } from './Button'
import { CurtainRow } from './Curtains'
import { FieldError, toFormError, type FormError } from './errors'
import { ErrorText, Field, PasswordField } from './Field'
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
        <TextAction onClick={() => setView('form')}>Back to log in</TextAction>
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
          <Field label="Email" placeholder={t('field.enterEmail')} type="email" value={email} onChange={setEmail} autoComplete="email" error={emailError} />
          <ErrorText error={formError} />
          <Button type="submit" busy={busy}>Send link</Button>
        </form>
        <TextAction onClick={() => setView('form')}>Back to log in</TextAction>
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
        <Field label="Email" placeholder={t('field.enterEmail')} type="email" value={email} onChange={setEmail} autoComplete="email" error={emailError} />
        <PasswordField value={password} onChange={setPassword} autoComplete="current-password" error={passwordError} />
        <ErrorText error={formError} />
        <Button type="submit" busy={busy}>Log in</Button>
      </form>
      <TextAction onClick={() => setView('forgot')}>Forgot password?</TextAction>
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
        <Field label="Email" placeholder={t('field.enterEmail')} type="email" value={email} onChange={setEmail} autoComplete="email" error={emailError} />
        <PasswordField value={password} onChange={setPassword} autoComplete="new-password" hint="At least 8 characters" error={passwordError} />
        <ErrorText error={formError} />
        <Button type="submit" busy={busy}>Create account</Button>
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
          <Button type="submit" busy={busy}>Save password</Button>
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

function Note({ children }: { children: ReactNode }) {
  return <p className="type-body-large">{children}</p>
}
