import type { Pack, SessionStatus } from './data'

// Стан заняття — не те, що записали при плануванні, а факт: чи заняття вже минуло.
// Минуло — з часу кінця, якщо він є; інакше з часу початку; без часу — опівночі після свого дня.
// «Зараз» — годинник пристрою (spec «Sessions pass automatically», FR-001 – FR-003).

interface SessionTime {
  date: string // YYYY-MM-DD
  startTime: string | null // HH:MM або HH:MM:SS
  endTime: string | null
}

function overAt({ date, startTime, endTime }: SessionTime): Date {
  const [y, m, d] = date.split('-').map(Number)
  const time = endTime ?? startTime
  if (!time) return new Date(y, m - 1, d + 1) // наступний день, 00:00
  const [h, min] = time.split(':').map(Number)
  return new Date(y, m - 1, d, h, min)
}

export function sessionStatus(session: SessionTime, now: Date): SessionStatus {
  return now.getTime() >= overAt(session).getTime() ? 'done' : 'planned'
}

// Ті самі пакети зі станами на момент `now` — щоб відкрита сторінка оновилась без запиту до сервера.
export function withStatusesAt(packs: Pack[], now: Date): Pack[] {
  return packs.map((p) => ({
    ...p,
    sessions: p.sessions.map((s) => ({ ...s, status: sessionStatus(s, now) })),
  }))
}
