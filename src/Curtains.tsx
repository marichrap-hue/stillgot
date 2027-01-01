import { useState, type ReactNode } from 'react'

// Ряд шторок (на телефоні — стовпчик). Відкрита забирає все місце, згорнуті — смуги з підписом.
//
// Перемикання без стрибків і без порожнього екрана:
// - вміст кожної шторки завжди на місці й завжди розміру відкритої шторки — під час анімації
//   він не перелаштовується (заголовок не перескакує на інший рядок), шторка лише показує
//   або ховає його;
// - вміст «прив'язаний» до того краю шторки, що рухається: та, що закривається, виїжджає вбік
//   разом зі своїм краєм, та, що відкривається, заїжджає з протилежного боку;
// - підпис згорнутої смуги проявляється наприкінці, коли смуга вже вузька.

export interface CurtainItem {
  id: string
  label: string
  bg: string // клас фону: on-grey / on-light
  body: ReactNode
}

const STRIP = 3.5 // rem — ширина (на телефоні висота) згорнутої смуги, = w-14 / h-14

export function CurtainRow({
  items,
  openId,
  onOpen,
}: {
  items: CurtainItem[]
  openId: string
  onOpen: (id: string) => void
}) {
  const openIndex = Math.max(
    items.findIndex((i) => i.id === openId),
    0,
  )
  // Звідки прийшли: від цього залежить, з якого боку заїжджає нова шторка.
  const [last, setLast] = useState(openIndex)
  const [dir, setDir] = useState(1)
  if (openIndex !== last) {
    setDir(openIndex > last ? 1 : -1)
    setLast(openIndex)
  }

  const collapsed = (items.length - 1) * STRIP
  const vars = {
    '--open-w': `calc(100vw - ${collapsed}rem)`,
    '--open-h': `calc(100dvh - ${collapsed}rem)`,
  } as React.CSSProperties

  return (
    <main className="flex h-full flex-col md:flex-row" style={vars}>
      {items.map((c, i) => {
        const open = i === openIndex
        // Лівіше відкритої — прив'язка до правого краю, правіше — до лівого;
        // сама відкрита — до краю, який рухається (залежить від напрямку).
        const toEnd = i < openIndex || (open && dir < 0)
        return (
          <section
            key={c.id}
            // Анімуємо саму ширину (на телефоні — висоту), а не flex: flex-basis між auto і 0%
            // не інтерполюється й перескакує, і шторка на мить стискалась до нуля.
            className={`${c.bg} relative flex min-h-0 min-w-0 flex-none flex-col overflow-hidden transition-[width,height] duration-500 ease-in-out md:h-auto md:flex-row ${
              toEnd ? 'justify-end' : 'justify-start'
            } ${open ? 'h-[var(--open-h)] md:w-[var(--open-w)]' : 'h-14 cursor-pointer md:w-14'}`}
            onClick={open ? undefined : () => onOpen(c.id)}
          >
            <div
              inert={!open}
              className="flex h-[var(--open-h)] w-full shrink-0 md:h-full md:w-[var(--open-w)]"
            >
              {c.body}
            </div>
            {/* Підпис згорнутої смуги — поверх вмісту, з'являється, коли смуга вже вузька. */}
            <div
              aria-hidden={open}
              className={`${c.bg} absolute inset-0 transition-opacity ${
                open ? 'pointer-events-none opacity-0 duration-150' : 'opacity-100 delay-300 duration-200'
              }`}
            >
              <button
                type="button"
                tabIndex={open ? -1 : 0}
                className="flex h-full w-full items-center px-4 text-left type-title-medium md:justify-center md:px-0 md:py-6 md:[writing-mode:vertical-rl]"
              >
                {c.label}
              </button>
            </div>
          </section>
        )
      })}
    </main>
  )
}
