import { useLayoutEffect, useState, type RefObject } from 'react'

// Скільки занять видно в клітинці дня (spec «Simple components»).

// Вміщуються всі — показуємо всі. Ні — останній рядок каже, скільки ще: «+3».
// Рядок лише один — замість занять їхня кількість: «×3». Жодного — про заняття каже лише колір дня.
export function dayLines(sessions: number, lines: number): { shown: number; more?: number; total?: number } {
  if (lines < 1) return { shown: 0 }
  if (sessions <= lines) return { shown: sessions }
  if (lines === 1) return { shown: 0, total: sessions }
  return { shown: lines - 1, more: sessions - lines + 1 }
}

const PHONE = '(width < 48rem)' // та сама межа, що й md: у класах

// Вимірюємо першу клітинку: усі дні однакові, а висота залежить від екрана, шторок і кількості тижнів.
// Рядок може зайти в нижній відступ: під літерами ще лишається повітря самого рядка.
export function useDayLines(grid: RefObject<HTMLElement | null>): { lines: number; phone: boolean } {
  const [fit, setFit] = useState({ lines: 1, phone: false })
  useLayoutEffect(() => {
    const el = grid.current
    if (!el) return
    const measure = () => {
      const list = el.querySelector<HTMLElement>('[data-sessions]')
      const cell = list?.closest('button')
      if (!list || !cell) return
      const style = getComputedStyle(list)
      const gap = parseFloat(style.rowGap) || 0
      const room = cell.getBoundingClientRect().bottom - list.getBoundingClientRect().top
      const lines = Math.max(0, Math.floor((room + gap) / (parseFloat(style.lineHeight) + gap)))
      const next = { lines, phone: matchMedia(PHONE).matches }
      setFit((old) => (old.lines === next.lines && old.phone === next.phone ? old : next))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  })
  return fit
}
