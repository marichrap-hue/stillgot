import type { ReactNode } from 'react'
import { Close } from 'pixelarticons/react'
import { IconButton } from './Button'

// Верхній рядок кожного спливаючого вікна: назва зліва, хрестик справа.
export function PopupHeader({ closeLabel = 'Close', onClose, children }: { closeLabel?: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      {children}
      <IconButton label={closeLabel} onClick={onClose}>
        <Close />
      </IconButton>
    </div>
  )
}
