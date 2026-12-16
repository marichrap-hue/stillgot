import en from './locales/en.json'

// Тексти інтерфейсу з файлів перекладу (src/locales/*.json: en, uk, de).
// Поки що сайт лише англійською: перемикач мови з'явиться з фічею «три мови» (пункт 5 плану).
// Тут лише тексти, змінені у фічі «Session and friendly errors»; решта переїде сюди в пункті 5.

export type TextKey = keyof typeof en

// Числа в тексті: t('checkNumbers.keepAmount', { amount: '750' }) → «Keep amount 750».
// Немає значення — {amount} лишається видно, щоб помилку було помітно.
export function t(key: TextKey, values?: Record<string, string>): string {
  const text: string = en[key]
  if (!values) return text
  return text.replace(/\{(\w+)\}/g, (all, name: string) => values[name] ?? all)
}
