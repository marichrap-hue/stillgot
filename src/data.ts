import { supabase } from './supabase'

// Дані користувача — з Supabase (таблиці packs і lessons, кожен бачить лише своє).
// У нового користувача тут порожньо: усе вносить він сам.

export type LessonStatus = 'done' | 'planned'

export interface Lesson {
  date: string // YYYY-MM-DD
  status: LessonStatus
}

export interface Pack {
  id: string
  name: string
  total: number // скільки занять куплено (оплачено)
  paidOn: string | null // YYYY-MM-DD — коли оплачено пакет; null — ще не оплачено / не вказано
  lessons: Lesson[]
}

interface PackRow {
  id: string
  name: string
  total: number
  paid_on: string | null
  lessons: Lesson[]
}

// Пакети разом із заняттями; порядок шторок — за датою оплати, старіші лівіше.
export async function loadPacks(): Promise<Pack[]> {
  const { data, error } = await supabase
    .from('packs')
    .select('id, name, total, paid_on, lessons(date, status)')
    .order('paid_on', { nullsFirst: false })
    .order('created_at')
  if (error) throw error
  return (data as PackRow[]).map((r) => ({
    id: r.id,
    name: r.name,
    total: r.total,
    paidOn: r.paid_on,
    lessons: r.lessons,
  }))
}

export function countLessons(pack: Pack) {
  const done = pack.lessons.filter((l) => l.status === 'done').length
  const planned = pack.lessons.filter((l) => l.status === 'planned').length
  return { done, planned, unscheduled: Math.max(pack.total - done - planned, 0) }
}

// Запланувати заняття пакета на дату. Дата в минулому — заняття вже пройшло (done),
// сьогодні й далі — заплановане (planned).
export async function scheduleLesson(packId: string, date: string) {
  const status: LessonStatus = date < todayKey() ? 'done' : 'planned'
  const { error } = await supabase.from('lessons').insert({ pack_id: packId, date, status })
  if (error) throw error
}

export function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
