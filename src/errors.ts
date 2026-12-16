import { t } from './i18n'

// Помилки, які бачить людина (фіча «Session and friendly errors»).
// Технічний текст сервера чи зв'язку на екран не потрапляє: лише в консоль браузера,
// яку бачить розробник. Нікуди не відправляється.

// Будь-яка помилка сервера чи зв'язку → «Something went wrong. Try again.»
export function friendlyError(err: unknown): string {
  console.error(err)
  return t('errors.generic')
}

// Вхід, реєстрація, новий пароль: де стоїть помилка.
// 'both' — неправильна пошта або пароль: червоні обидва поля, текст під паролем.
// 'form' — над головною кнопкою, жодне поле не червоне.
export type AuthErrorField = 'email' | 'password' | 'both' | 'form'

export interface FormError {
  field: AuthErrorField
  message: string
}

// Помилка, яку знайшла сама форма (ще до сервера), з полем, якого вона стосується.
export class FieldError extends Error {
  field: AuthErrorField
  constructor(field: AuthErrorField, message: string) {
    super(message)
    this.field = field
  }
}

// Відповідь сервера → поле і текст. Відомі випадки — свій текст; решта — загальний над кнопкою,
// навіть якщо в тексті сервера є «email» чи «password» (spec FR-003).
export function toFormError(err: unknown): FormError {
  if (err instanceof FieldError) return { field: err.field, message: err.message }
  const m = (err instanceof Error ? err.message : String(err)).toLowerCase()
  if (m.includes('invalid login credentials')) return { field: 'both', message: t('errors.wrongCredentials') }
  if (m.includes('email not confirmed')) return { field: 'email', message: t('errors.emailNotConfirmed') }
  if (m.includes('already registered')) return { field: 'email', message: t('errors.emailTaken') }
  return { field: 'form', message: friendlyError(err) }
}
