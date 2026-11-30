import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Close } from 'pixelarticons/react'
import { countLessons, scheduleLessons, type Pack } from './data'
import { parse, repeatDates, weekday, type EndMode, type RepeatMode } from './repeat'

// Вікно «Schedule class» біля дня, на який клікнули. Налаштування — за зразком створення
// події в Google Calendar: час, повторення (один раз / щотижня / свої дні), коли закінчити.
// Стиль наш: біле, чорна рамка, без заокруглень; поля з лінією знизу; кнопка — чорна плашка.
// Вікно стоїть поруч із днем і не виходить за межі екрана.

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function SchedulePanel({
  date,
  packs,
  onClose,
  onDone,
}: {
  date: string
  packs: Pack[]
  onClose: () => void
  onDone: () => Promise<void>
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)

  // Календарі, у яких ще є вільні заняття.
  const eligible = packs.filter((p) => countLessons(p).unscheduled > 0)
  const [packId, setPackId] = useState(eligible[0]?.id ?? '')
  const pack = eligible.find((p) => p.id === packId) ?? eligible[0]

  const clickedDay = weekday(parse(date))
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [mode, setMode] = useState<RepeatMode>('once')
  const [every, setEvery] = useState('1')
  const [days, setDays] = useState<number[]>([clickedDay])
  const [end, setEnd] = useState<EndMode>('runout')
  const [until, setUntil] = useState('')
  const [count, setCount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Поруч із днем: праворуч від нього, а якщо не влазить — ліворуч; по висоті — у межах екрана.
  useLayoutEffect(() => {
    const anchor = ref.current?.parentElement?.getBoundingClientRect()
    const box = ref.current?.getBoundingClientRect()
    if (!anchor || !box) return
    const gap = 4
    const vw = window.innerWidth
    const vh = window.innerHeight
    let left = anchor.right + gap
    if (left + box.width > vw - 8) left = anchor.left - box.width - gap
    left = Math.max(8, Math.min(left, vw - box.width - 8))
    const top = Math.max(8, Math.min(anchor.top, vh - box.height - 8))
    setPos({ left, top })
  }, [mode, end])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      // Клік по самому дню обробляє клітинка (закриває/відкриває).
      if (ref.current?.parentElement?.contains(t)) return
      onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [onClose])

  const remaining = pack ? countLessons(pack).unscheduled : 0
  const taken = new Set(pack?.lessons.map((l) => l.date) ?? [])
  const dates = pack
    ? repeatDates(
        date,
        { mode, every: Number(every), days, end, until, count: Number(count) },
        remaining,
        taken,
      )
    : []
  const wantedMore = end === 'after' && mode !== 'once' && Number(count) > remaining

  const timeError = from && to && to <= from ? 'End time must be after start time.' : null

  const submit = async () => {
    if (!pack || !dates.length || timeError) return
    setBusy(true)
    setError(null)
    try {
      await scheduleLessons(pack.id, dates, from || null, to || null)
      await onDone()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setBusy(false)
    }
  }

  const toggleDay = (d: number) =>
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]))

  return (
    <div
      ref={ref}
      style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}
      className="fixed z-30 w-80 border border-ink bg-paper text-ink"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <span className="text-sm">{longDate(date)}</span>
        <button type="button" onClick={onClose} aria-label="Close">
          <Close />
        </button>
      </div>

      {!pack ? (
        <p className="border-t border-ink px-3 py-3 text-sm text-muted">All paid classes are scheduled.</p>
      ) : (
        <div className="flex flex-col gap-5 border-t border-ink px-3 pt-4 pb-3">
          {/* У «All» — вибір календаря; у календарі пакета він один. */}
          {packs.length > 1 && (
            <Mini label="Calendar">
              <select value={pack.id} onChange={(e) => setPackId(e.target.value)} className={inputCls}>
                {eligible.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {countLessons(p).unscheduled} left
                  </option>
                ))}
              </select>
            </Mini>
          )}

          <div className="flex items-end gap-4">
            <Mini label="From" hint="Optional">
              <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
            </Mini>
            <Mini label="To">
              <input type="time" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
            </Mini>
          </div>
          {timeError && <p className="-mt-3 text-xs text-error">{timeError}</p>}

          <Mini label="Repeat">
            <select value={mode} onChange={(e) => setMode(e.target.value as RepeatMode)} className={inputCls}>
              <option value="once">Does not repeat</option>
              <option value="weekly">Weekly on {DAYS[clickedDay]}</option>
              <option value="custom">Custom…</option>
            </select>
          </Mini>

          {mode === 'custom' && (
            <>
              <div className="flex items-baseline gap-2 text-sm">
                <span>Every</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={every}
                  onChange={(e) => setEvery(e.target.value)}
                  className="w-10 border-b border-ink bg-transparent text-center text-lg outline-none"
                />
                <span>{Number(every) === 1 ? 'week' : 'weeks'} on</span>
              </div>
              <div className="flex gap-1">
                {DAY_SHORT.map((d, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleDay(i)}
                    aria-pressed={days.includes(i)}
                    aria-label={DAYS[i]}
                    className={`h-8 flex-1 border border-ink text-sm ${days.includes(i) ? 'bg-ink text-paper' : ''}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </>
          )}

          {mode !== 'once' && (
            <fieldset className="flex flex-col gap-2 text-sm">
              <legend className="pb-2 text-xs">Ends</legend>
              <Radio checked={end === 'runout'} onChange={() => setEnd('runout')}>
                When paid classes run out
              </Radio>
              <Radio checked={end === 'on'} onChange={() => setEnd('on')}>
                On
                <input
                  type="date"
                  value={until}
                  min={date}
                  onChange={(e) => {
                    setUntil(e.target.value)
                    setEnd('on')
                  }}
                  className="ml-2 border-b border-ink bg-transparent outline-none"
                />
              </Radio>
              <Radio checked={end === 'after'} onChange={() => setEnd('after')}>
                After
                <input
                  type="text"
                  inputMode="numeric"
                  value={count}
                  onChange={(e) => {
                    setCount(e.target.value)
                    setEnd('after')
                  }}
                  className="mx-2 w-10 border-b border-ink bg-transparent text-center outline-none"
                />
                classes
              </Radio>
            </fieldset>
          )}

          {/* Підсумок — що саме буде заплановано. */}
          <p className="text-xs text-muted">
            {dates.length === 0
              ? mode === 'custom' && !days.length
                ? 'Pick at least one day.'
                : 'Nothing to schedule for these settings.'
              : `${dates.length} ${dates.length === 1 ? 'class' : 'classes'} · ${shortDate(dates[0])}${
                  dates.length > 1 ? ` – ${shortDate(dates[dates.length - 1])}` : ''
                }`}
            {wantedMore && ` · only ${remaining} left in ${pack.name}`}
          </p>

          {error && <p className="text-xs text-error">{error}</p>}

          <button
            type="button"
            onClick={submit}
            disabled={busy || !dates.length || !!timeError}
            className="flex items-center justify-between bg-ink p-2 text-left text-sm text-paper disabled:bg-passed disabled:text-muted"
          >
            <span>
              {busy ? 'Wait…' : dates.length > 1 ? `Schedule ${dates.length} classes` : 'Schedule class'}
            </span>
            <ArrowRight />
          </button>
        </div>
      )}
    </div>
  )
}

const inputCls = 'w-full border-b border-ink bg-transparent py-1 text-lg outline-none'

function Mini({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="flex justify-between text-xs">
        <span>{label}</span>
        {hint && <span className="text-muted">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function Radio({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="flex items-center gap-2">
      <input type="radio" checked={checked} onChange={onChange} className="accent-ink" />
      <span className="flex items-center">{children}</span>
    </label>
  )
}

function longDate(key: string) {
  const d = parse(key)
  return `${DAYS[weekday(d)]}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`
}

function shortDate(key: string) {
  const d = parse(key)
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
}
