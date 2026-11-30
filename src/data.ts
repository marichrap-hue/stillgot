import { supabase } from './supabase'

// Дані користувача — з Supabase (таблиці packs і lessons, кожен бачить лише своє).
// У нового користувача тут порожньо: усе вносить він сам.

export type LessonStatus = 'done' | 'planned'

export interface Lesson {
  id: string
  date: string // YYYY-MM-DD
  status: LessonStatus
  startTime: string | null // HH:MM
  endTime: string | null // HH:MM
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
  lessons: { id: string; date: string; status: LessonStatus; start_time: string | null; end_time: string | null }[]
}

// Пакети разом із заняттями; порядок шторок — за датою оплати, старіші лівіше.
export async function loadPacks(): Promise<Pack[]> {
  const { data, error } = await supabase
    .from('packs')
    .select('id, name, total, paid_on, lessons(id, date, status, start_time, end_time)')
    .order('paid_on', { nullsFirst: false })
    .order('created_at')
  if (error) throw error
  return (data as PackRow[]).map((r) => ({
    id: r.id,
    name: r.name,
    total: r.total,
    paidOn: r.paid_on,
    lessons: r.lessons.map((l) => ({
      id: l.id,
      date: l.date,
      status: l.status,
      startTime: l.start_time?.slice(0, 5) ?? null,
      endTime: l.end_time?.slice(0, 5) ?? null,
    })),
  }))
}

export function countLessons(pack: Pack) {
  const done = pack.lessons.filter((l) => l.status === 'done').length
  const planned = pack.lessons.filter((l) => l.status === 'planned').length
  return { done, planned, unscheduled: Math.max(pack.total - done - planned, 0) }
}

// Запланувати заняття пакета на кілька дат (одна — без повторення). Дата в минулому — заняття
// вже пройшло (done), сьогодні й далі — заплановане (planned). Час необов'язковий.
export async function scheduleLessons(packId: string, dates: string[], startTime: string | null, endTime: string | null) {
  const today = todayKey()
  const rows = dates.map((date) => ({
    pack_id: packId,
    date,
    status: (date < today ? 'done' : 'planned') as LessonStatus,
    start_time: startTime,
    end_time: endTime,
  }))
  const { error } = await supabase.from('lessons').insert(rows)
  if (error) throw error
}

// Змінити час заняття (порожній — без часу).
export async function updateLessonTime(id: string, startTime: string | null, endTime: string | null) {
  const { error } = await supabase.from('lessons').update({ start_time: startTime, end_time: endTime }).eq('id', id)
  if (error) throw error
}

// Скасувати (видалити) заняття.
export async function cancelLesson(id: string) {
  const { error } = await supabase.from('lessons').delete().eq('id', id)
  if (error) throw error
}

export function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
