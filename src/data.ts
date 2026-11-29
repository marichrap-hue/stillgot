// Заглушки для показу механіки шторок. Пізніше дані приходитимуть із Supabase,
// а на старті в нового користувача тут буде порожньо.

export type LessonStatus = 'done' | 'planned'

export interface Lesson {
  date: string // YYYY-MM-DD
  status: LessonStatus
}

export interface Pack {
  id: string
  name: string
  total: number // скільки занять куплено (оплачено)
  paidOn: string // YYYY-MM-DD — коли оплачено пакет
  lessons: Lesson[]
}

export const packs: Pack[] = [
  {
    id: 'yoga',
    name: 'Yoga',
    paidOn: '2026-10-28',
    total: 10,
    lessons: [
      { date: '2026-11-03', status: 'done' },
      { date: '2026-11-06', status: 'done' },
      { date: '2026-11-10', status: 'done' },
      { date: '2026-11-13', status: 'done' },
      { date: '2026-11-24', status: 'planned' },
      { date: '2026-11-27', status: 'planned' },
    ],
  },
  {
    id: 'english',
    name: 'English',
    paidOn: '2026-10-30',
    total: 8,
    lessons: [
      { date: '2026-11-04', status: 'done' },
      { date: '2026-11-11', status: 'done' },
      { date: '2026-11-18', status: 'done' },
      { date: '2026-11-25', status: 'planned' },
    ],
  },
  {
    id: 'swimming',
    name: 'Swimming',
    paidOn: '2026-10-02',
    total: 12,
    lessons: [
      { date: '2026-11-02', status: 'done' },
      { date: '2026-11-09', status: 'done' },
      { date: '2026-11-16', status: 'done' },
      { date: '2026-11-23', status: 'planned' },
      { date: '2026-11-30', status: 'planned' },
    ],
  },
]

export function countLessons(pack: Pack) {
  const done = pack.lessons.filter((l) => l.status === 'done').length
  const planned = pack.lessons.filter((l) => l.status === 'planned').length
  return { done, planned, unscheduled: Math.max(pack.total - done - planned, 0) }
}
