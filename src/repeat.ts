// Повторення заняття — за зразком Google Calendar, під пакети з обмеженою кількістю занять.
//   once   — один раз;
//   weekly — щотижня в той день тижня, на який клікнули;
//   custom — кожні N тижнів у вибрані дні тижня.
// Закінчення: коли скінчаться заняття пакета (за замовчуванням), у дату, або після N занять.
// У будь-якому разі не більше, ніж лишилось нерозпланованих занять у пакеті.

export type RepeatMode = 'once' | 'weekly' | 'custom'
export type EndMode = 'runout' | 'on' | 'after'

export interface RepeatRule {
  mode: RepeatMode
  every: number // кожні N тижнів (custom)
  days: number[] // дні тижня 0 = Mon … 6 = Sun (custom)
  end: EndMode
  until: string // YYYY-MM-DD (end = 'on')
  count: number // скільки занять (end = 'after')
}

const MAX_WEEKS = 104 // запобіжник: не далі ніж на два роки

// Дати занять від start (включно), без тих, де заняття цього пакета вже є.
export function repeatDates(start: string, rule: RepeatRule, remaining: number, taken: Set<string>): string[] {
  if (remaining <= 0) return []
  if (rule.mode === 'once') return taken.has(start) ? [] : [start]

  const s = parse(start)
  const days = rule.mode === 'weekly' ? [weekday(s)] : [...rule.days].sort((a, b) => a - b)
  const every = rule.mode === 'weekly' ? 1 : Math.max(1, Math.floor(rule.every) || 1)
  if (!days.length) return []

  let limit = remaining
  if (rule.end === 'after') limit = Math.min(limit, Math.max(0, Math.floor(rule.count) || 0))

  const monday = addDays(s, -weekday(s)) // понеділок тижня першого заняття
  const out: string[] = []
  for (let w = 0; w < MAX_WEEKS && out.length < limit; w += every) {
    for (const d of days) {
      const date = addDays(monday, w * 7 + d)
      const key = fmt(date)
      if (key < start) continue
      if (rule.end === 'on' && key > rule.until) return out
      if (taken.has(key)) continue
      out.push(key)
      if (out.length >= limit) break
    }
  }
  return out
}

export function weekday(d: Date) {
  return (d.getDay() + 6) % 7 // 0 = Mon
}

export function parse(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

export function fmt(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
