import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronDown } from 'pixelarticons/react'
import { t } from './i18n'

// Вигляд календаря (spec «Composed components», Calendar header): список під «Month». Обраний — місяць;
// тиждень видно, але він ще не працює («Coming soon») — оживе разом із тижневим виглядом (пункт 3 плану).
export function ViewMenu() {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const selected = useRef<HTMLButtonElement>(null)

  // Закривається кліком поза списком; відкритий — одразу приймає стрілки з клавіатури.
  useEffect(() => {
    if (!open) return
    selected.current?.focus()
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const close = () => {
    setOpen(false)
    button.current?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') return close()
    if (e.key === 'Tab') return setOpen(false)
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[role=menuitemradio]')]
    const step = e.key === 'ArrowDown' ? 1 : -1
    const now = items.indexOf(document.activeElement as HTMLElement)
    items[(now + step + items.length) % items.length].focus()
  }

  return (
    <div ref={root} className="relative flex">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="-m-1 flex h-8 cursor-pointer items-center gap-2 rounded-control px-1 type-body-large outline-strong -outline-offset-2 hover:bg-(--icon-hover) active:bg-(--icon-hover) focus-visible:outline-1 md:-m-2 md:h-10 md:px-2 md:-outline-offset-6"
      >
        {t('view.month')}
        <ChevronDown />
      </button>
      {open && (
        <div
          role="menu"
          onKeyDown={onKeyDown}
          className="absolute top-full right-0 z-30 mt-2 w-56 border border-strong on-light type-body-large"
        >
          <button
            ref={selected}
            type="button"
            role="menuitemradio"
            aria-checked="true"
            tabIndex={-1}
            onClick={close}
            className="flex w-full cursor-pointer bg-surface-inverse px-4 py-3 text-left text-inverse outline-inverse -outline-offset-3 focus-visible:outline-1"
          >
            {t('view.month')}
          </button>
          <button
            type="button"
            role="menuitemradio"
            aria-checked="false"
            aria-disabled="true"
            tabIndex={-1}
            className="flex w-full items-center justify-between gap-3 bg-surface-grey px-4 py-3 text-left text-secondary outline-strong -outline-offset-3 focus-visible:outline-1"
          >
            {t('view.week')}
            <span className="type-caption">{t('view.comingSoon')}</span>
          </button>
        </div>
      )}
    </div>
  )
}
