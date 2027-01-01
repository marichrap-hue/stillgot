import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Close } from 'pixelarticons/react'
import { cancelSession, countSessions, scheduleSessions, updateSessionTime, type Pack, type Session } from './data'
import { friendlyError } from './errors'
import { t } from './i18n'

// Вікно «Schedule session» біля дня, на який клікнули: зверху — заняття, що вже є цього дня
// (кожному можна змінити час або скасувати), нижче — запланувати ще одне, за бажанням із часом. Занять на день
// може бути кілька. Без повторень (рішення 30.11.2026: по одному).
// Стиль наш: біле, чорна рамка, без заокруглень; поля з лінією знизу; кнопка — чорна плашка.
// Вікно стоїть поруч із днем і не виходить за межі екрана.

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function SchedulePanel({
  date,
  packs,
  onClose,
  onDone,
  onChanged,
}: {
  date: string
  packs: Pack[]
  onClose: () => void
  onDone: () => Promise<void> // заплановано — закрити й оновити
  onChanged: () => Promise<void> // скасовано — оновити, вікно лишається
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)

  // Календарі, у яких ще є вільні заняття.
  const eligible = packs.filter((p) => countSessions(p).unscheduled > 0)
  const [packId, setPackId] = useState(eligible[0]?.id ?? '')
  const pack = eligible.find((p) => p.id === packId) ?? eligible[0]

  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Поруч із днем: праворуч від нього, а якщо не влазить — ліворуч; по висоті — у межах екрана.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const place = () => {
      const anchor = el.parentElement?.getBoundingClientRect()
      const box = el.getBoundingClientRect()
      if (!anchor) return
      const gap = 4
      const vw = window.innerWidth
      const vh = window.innerHeight
      let left = anchor.right + gap
      if (left + box.width > vw - 8) left = anchor.left - box.width - gap
      left = Math.max(8, Math.min(left, vw - box.width - 8))
      const top = Math.max(8, Math.min(anchor.top, vh - box.height - 8))
      setPos((p) => (p && p.left === left && p.top === top ? p : { left, top }))
    }
    place()
    // Вміст змінився (скасували заняття, відкрили правку часу) — вікно змінило розмір, ставимо заново.
    const observer = new ResizeObserver(place)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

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

  // Заняття цього дня — у календарі пакета його власні, в «All» — усіх календарів.
  const existing = packs.flatMap((p) =>
    p.sessions.filter((s) => s.date === date).map((s) => ({ session: s, packName: p.name })),
  )
  // За часом; заняття без часу — в кінці.
  existing.sort((a, b) => (a.session.startTime ?? '99:99').localeCompare(b.session.startTime ?? '99:99'))

  const timeError = from && to && to <= from ? t('errors.timeBackwards') : null

  const submit = async () => {
    if (!pack || timeError) return
    setBusy(true)
    setError(null)
    try {
      await scheduleSessions(pack.id, [date], from || null, to || null)
      await onDone()
    } catch (e) {
      setError(friendlyError(e))
      setBusy(false)
    }
  }

  return (
    <div
      ref={ref}
      style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}
      className="fixed z-30 w-80 border border-strong on-light text-primary"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <span className="text-sm">{longDate(date)}</span>
        <button type="button" onClick={onClose} aria-label="Close">
          <Close />
        </button>
      </div>

      {existing.length > 0 && (
        <ul className="border-t border-strong">
          {existing.map(({ session, packName }) => (
            <ExistingSession
              key={session.id}
              session={session}
              packName={packs.length > 1 ? packName : null}
              onChanged={onChanged}
            />
          ))}
        </ul>
      )}

      {!pack ? (
        <p className="border-t border-strong px-3 py-3 text-sm text-secondary">{t('schedule.allScheduled')}</p>
      ) : (
        <div className="flex flex-col gap-5 border-t border-strong px-3 pt-4 pb-3">
          {/* У «All» — вибір календаря; у календарі пакета він один. */}
          {packs.length > 1 && (
            <Mini label="Calendar">
              <select value={pack.id} onChange={(e) => setPackId(e.target.value)} className={inputCls}>
                {eligible.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {countSessions(p).unscheduled} left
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

          {error && <p className="text-xs text-error">{error}</p>}

          <button
            type="button"
            onClick={submit}
            disabled={busy || !!timeError}
            className="flex items-center justify-between bg-surface-inverse p-2 text-left text-sm text-inverse disabled:bg-(--inactive) disabled:text-(color:--inactive-text)"
          >
            <span>{busy ? 'Wait…' : t('schedule.scheduleSession')}</span>
            <ArrowRight />
          </button>
        </div>
      )}
    </div>
  )
}

// Заняття, що вже є цього дня: час (або «No time»), стан, календар (в «All»), дії Edit і Cancel.
// Edit — змінити час просто в рядку (From – To, Save / Keep as is).
// Cancel — у два кроки: «Cancel session?» з червоним «Yes» і «Keep».
function ExistingSession({
  session,
  packName,
  onChanged,
}: {
  session: Session
  packName: string | null
  onChanged: () => Promise<void>
}) {
  const [step, setStep] = useState<'view' | 'edit' | 'cancel'>('view')
  const [from, setFrom] = useState(session.startTime ?? '')
  const [to, setTo] = useState(session.endTime ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const time = session.startTime ? `${session.startTime}${session.endTime ? `–${session.endTime}` : ''}` : 'No time'
  const timeError = from && to && to <= from ? t('errors.timeBackwards') : null

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await fn()
      await onChanged()
      setStep('view')
    } catch (e) {
      setError(friendlyError(e))
    } finally {
      setBusy(false)
    }
  }

  const startEdit = () => {
    setFrom(session.startTime ?? '')
    setTo(session.endTime ?? '')
    setError(null)
    setStep('edit')
  }

  return (
    <li className="flex flex-col gap-2 border-b border-subtle px-3 py-2 last:border-b-0">
      <div className="flex items-center gap-3 text-sm">
        <span className="tabular-nums">{time}</span>
        <span className="flex-1 truncate text-secondary">
          {packName ? `${packName} · ` : ''}
          {session.status === 'done' ? 'Passed' : 'Planned'}
        </span>
        {step === 'view' && (
          <span className="flex items-center gap-3 text-xs">
            <button type="button" onClick={startEdit} className="underline underline-offset-4">
              Edit
            </button>
            <button type="button" onClick={() => setStep('cancel')} className="underline underline-offset-4">
              Cancel
            </button>
          </span>
        )}
        {step === 'cancel' && (
          <span className="flex items-center gap-3 text-xs">
            <span>{t('schedule.cancelSessionQuestion')}</span>
            <button
              type="button"
              onClick={() => run(() => cancelSession(session.id))}
              disabled={busy}
              className="bg-error px-2 py-1 text-inverse disabled:bg-(--inactive) disabled:text-(color:--inactive-text)"
            >
              {busy ? '…' : 'Yes'}
            </button>
            <button type="button" onClick={() => setStep('view')} className="underline underline-offset-4">
              Keep
            </button>
          </span>
        )}
      </div>

      {step === 'edit' && (
        <div className="flex flex-col gap-3 pb-1">
          <div className="flex items-end gap-4">
            <Mini label="From">
              <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
            </Mini>
            <Mini label="To">
              <input type="time" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
            </Mini>
          </div>
          {timeError && <p className="text-xs text-error">{timeError}</p>}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => run(() => updateSessionTime(session.id, from || null, to || null))}
              disabled={busy || !!timeError}
              className="flex flex-1 items-center justify-between bg-surface-inverse p-2 text-left text-sm text-inverse disabled:bg-(--inactive) disabled:text-(color:--inactive-text)"
            >
              <span>{busy ? 'Wait…' : 'Save time'}</span>
              <ArrowRight />
            </button>
            <button type="button" onClick={() => setStep('view')} className="text-xs underline underline-offset-4">
              Keep as is
            </button>
          </div>
        </div>
      )}
      {error && <p className="text-xs text-error">{error}</p>}
    </li>
  )
}

const inputCls = 'w-full border-b border-strong bg-transparent py-1 text-lg outline-none'

function Mini({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="flex justify-between text-xs">
        <span>{label}</span>
        {hint && <span className="text-secondary">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function longDate(key: string) {
  const d = parse(key)
  return `${DAYS[weekday(d)]}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`
}

function parse(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function weekday(d: Date) {
  return (d.getDay() + 6) % 7 // 0 = Mon
}
