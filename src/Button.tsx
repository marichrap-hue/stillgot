import type { ReactNode, Ref } from 'react'
import { ArrowRight } from 'pixelarticons/react'

// Кнопка (spec «Kit by the standards», components.md). Primary — головна дія, зі стрілкою;
// secondary — друга дія поруч із кнопкою; danger — останній крок видалення. Займає всю ширину свого місця, а в рядку — ширину тексту.
// Натиснута має вигляд наведеної: на телефоні наведення немає, а натиск має бути видно.
const FILLED = 'text-inverse disabled:bg-(--inactive) disabled:text-(color:--inactive-text)'
const LOOK = {
  primary: `bg-surface-inverse enabled:hover:bg-surface-inverse-hover enabled:active:bg-surface-inverse-hover ${FILLED}`,
  // Рамка — усередині краю, тож розмір і відступи ті самі, що в інших.
  secondary:
    'bg-surface-light text-primary inset-ring inset-ring-(color:--border-color-strong) enabled:hover:bg-surface-grey enabled:active:bg-surface-grey disabled:bg-transparent disabled:text-secondary disabled:inset-ring-(color:--border-color-subtle)',
  danger: `bg-error enabled:hover:bg-error-hover enabled:active:bg-error-hover ${FILLED}`,
}

export function Button({
  variant = 'primary',
  type = 'button',
  busy = false,
  busyLabel = 'Wait…',
  disabled = false,
  onClick,
  children,
}: {
  variant?: keyof typeof LOOK
  type?: 'button' | 'submit'
  busy?: boolean
  busyLabel?: string
  disabled?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={busy || disabled}
      className={`flex min-h-10 items-center justify-between rounded-control p-2 text-left type-body-medium outline-offset-2 outline-strong enabled:cursor-pointer focus-visible:outline-1 ${LOOK[variant]}`}
    >
      <span>{busy ? busyLabel : children}</span>
      {variant === 'primary' && <ArrowRight />}
    </button>
  )
}

// Кнопка-іконка — кольори Secondary без рамки: під курсором і під час натискання за іконкою з'являється квадрат.
// Він більший за іконку, але місця не займає (від'ємний відступ), тож іконка стоїть як стояла.
// Квадрат 40; де іконкам тісно — 32: у полі (щоб не закривати його лінію), а на телефоні — і в рядку місяця.
const AREA = {
  normal: '-m-2 p-2 -outline-offset-6',
  tight: '-m-1 p-1 -outline-offset-2',
  'tight-on-phone': '-m-1 p-1 -outline-offset-2 md:-m-2 md:p-2 md:-outline-offset-6',
}

export function IconButton({
  label,
  area = 'normal',
  onClick,
  ref,
  children,
}: {
  label: string
  area?: keyof typeof AREA
  onClick: () => void
  ref?: Ref<HTMLButtonElement>
  children: ReactNode
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`shrink-0 cursor-pointer rounded-control outline-strong hover:bg-(--icon-hover) active:bg-(--icon-hover) focus-visible:outline-1 ${AREA[area]}`}
    >
      {children}
    </button>
  )
}

// Текстова дія — підкреслений текст: там, де поруч немає кнопки, або веде на інший екран.
export function TextAction({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer self-start type-body-medium underline underline-offset-4 hover:no-underline active:no-underline outline-offset-2 outline-strong focus-visible:outline-1"
    >
      {children}
    </button>
  )
}
