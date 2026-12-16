import en from './locales/en.json'

// Тексти інтерфейсу з файлів перекладу (src/locales/*.json: en, uk, de).
// Поки що сайт лише англійською: перемикач мови з'явиться з фічею «три мови» (пункт 5 плану).
// Тут лише тексти, змінені у фічі «Session and friendly errors»; решта переїде сюди в пункті 5.

export type TextKey = keyof typeof en

export function t(key: TextKey): string {
  return en[key]
}
