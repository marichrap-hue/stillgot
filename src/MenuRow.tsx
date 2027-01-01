import type { ReactNode } from 'react'
import { ChevronDown, ChevronUp } from 'pixelarticons/react'

// Рядки спливаючих вікон «Profile» і «Calendar settings»: підпис зліва, значення справа (сіре),
// шеврон; під рядком — його розгорнута форма. Відкритий лише один рядок — це стежить вікно.
export function MenuRow({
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
    <div className="border-t border-strong">
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3 text-left type-body-large">
        <span className="flex-1">{label}</span>
        {value && <span className="type-body-medium text-secondary">{value}</span>}
        {open ? <ChevronUp /> : <ChevronDown />}
      </button>
      {open && <div className="px-4 pt-2 pb-6">{children}</div>}
    </div>
  )
}

// Сіра примітка під формою: що вже зроблено («Password changed.», «Name saved.»).
export function Done({ children }: { children: ReactNode }) {
  return <p className="type-caption text-secondary">{children}</p>
}
