import { sessionStatus } from './sessionState'
import { supabase } from './supabase'

// Дані користувача — з Supabase (таблиці packs і sessions, кожен бачить лише своє).
// У нового користувача тут порожньо: усе вносить він сам.

export type SessionStatus = 'done' | 'planned'

export interface Session {
  id: string
  date: string // YYYY-MM-DD
  status: SessionStatus
  startTime: string | null // HH:MM
  endTime: string | null // HH:MM
}

export interface Pack {
  id: string
  name: string
  total: number // скільки занять куплено (оплачено)
  paidOn: string | null // YYYY-MM-DD — коли оплачено пакет; null — ще не оплачено / не вказано
  shareToken: string | null // є — календар відкритий для перегляду за посиланням
  sessions: Session[]
}

interface PackRow {
  id: string
  name: string
  total: number
  paid_on: string | null
  share_token?: string | null
  sessions: { id: string; date: string; status: SessionStatus; start_time: string | null; end_time: string | null }[]
}

// Пакети разом із заняттями; порядок шторок — за датою оплати, старіші лівіше.
export async function loadPacks(): Promise<Pack[]> {
  const { data, error } = await supabase
    .from('packs')
    .select('id, name, total, paid_on, share_token, sessions(id, date, status, start_time, end_time)')
    .order('paid_on', { nullsFirst: false })
    .order('created_at')
  if (error) throw error
  return (data as PackRow[]).map(toPack)
}

function toPack(r: PackRow): Pack {
  return {
    id: r.id,
    name: r.name,
    total: r.total,
    paidOn: r.paid_on,
    shareToken: r.share_token ?? null,
    // Стан — за датою й часом на цю мить, а не той, що записали при плануванні.
    sessions: r.sessions.map((s) => {
      const session = {
        id: s.id,
        date: s.date,
        startTime: s.start_time?.slice(0, 5) ?? null,
        endTime: s.end_time?.slice(0, 5) ?? null,
      }
      return { ...session, status: sessionStatus(session, new Date()) }
    }),
  }
}

// Календар за посиланням «для перегляду» — без входу. null — посилання вимкнули або воно хибне.
export async function loadSharedPack(token: string): Promise<Pack | null> {
  const { data, error } = await supabase.rpc('get_shared_pack', { token })
  if (error) throw error
  return data ? toPack(data as PackRow) : null
}

// Увімкнути перегляд за посиланням (новий токен) або вимкнути (null — старе посилання перестає працювати).
export async function setShareToken(packId: string, token: string | null) {
  const { error } = await supabase.from('packs').update({ share_token: token }).eq('id', packId)
  if (error) throw error
}

// Перейменувати календар: змінюється лише назва — заняття, лічильники й посилання лишаються.
export async function renamePack(id: string, name: string) {
  const { error } = await supabase.from('packs').update({ name }).eq('id', id)
  if (error) throw error
}

// Видалити календар. Його заняття база видаляє разом із ним (on delete cascade), посилання
// для перегляду — це поле самого календаря, тож воно перестає працювати.
export async function deletePack(id: string) {
  const { error } = await supabase.from('packs').delete().eq('id', id)
  if (error) throw error
}

export function shareUrl(token: string) {
  return `${window.location.origin}/?view=${token}`
}

export function countSessions(pack: Pack) {
  const done = pack.sessions.filter((s) => s.status === 'done').length
  const planned = pack.sessions.filter((s) => s.status === 'planned').length
  return { done, planned, unscheduled: Math.max(pack.total - done - planned, 0) }
}

// Запланувати заняття пакета на кілька дат (одна — без повторення). Час необов'язковий.
// Записаний стан інтерфейс не читає (див. toPack), але й він — за тим самим правилом.
export async function scheduleSessions(packId: string, dates: string[], startTime: string | null, endTime: string | null) {
  const now = new Date()
  const rows = dates.map((date) => ({
    pack_id: packId,
    date,
    status: sessionStatus({ date, startTime, endTime }, now),
    start_time: startTime,
    end_time: endTime,
  }))
  const { error } = await supabase.from('sessions').insert(rows)
  if (error) throw error
}

// Змінити час заняття (порожній — без часу).
export async function updateSessionTime(id: string, startTime: string | null, endTime: string | null) {
  const { error } = await supabase.from('sessions').update({ start_time: startTime, end_time: endTime }).eq('id', id)
  if (error) throw error
}

// Скасувати (видалити) заняття.
export async function cancelSession(id: string) {
  const { error } = await supabase.from('sessions').delete().eq('id', id)
  if (error) throw error
}
