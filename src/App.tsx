import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { Session, User as AuthUser } from '@supabase/supabase-js'
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Close,
  Logout,
  Pencil,
  SettingsCog,
  User,
} from 'pixelarticons/react'
import { AuthScreen, NewPasswordScreen } from './Auth'
import { CurtainRow, type CurtainItem } from './Curtains'
import { NewPackForm } from './NewPack'
import { ProfileMenu } from './Profile'
import { countLessons, loadPacks, scheduleLesson, type LessonStatus, type Pack } from './data'
import { supabase } from './supabase'

// Розкладка — за макетом у Figma (Fashion, кадр «1», 157:795).

const ALL_ID = 'all'
// Перша шторка — «+ New»: у ній форма нового календаря.
const NEW_ID = 'new'

// Користувач — для спливаючого профілю у верхньому рядку кожної шторки.
const CurrentUser = createContext<AuthUser | null>(null)

interface Curtain {
  id: string
  name: string
  packs: Pack[]
}

// Окремий календар «All» збирає всі пакети разом; далі — по шторці на кожен пакет.
function toCurtains(packs: Pack[]): Curtain[] {
  // «+ New» — крайня зліва. «All» — лише з двох календарів: з одним він повторює єдиний календар.
  return [
    { id: NEW_ID, name: '+ New', packs: [] },
    ...(packs.length >= 2 ? [{ id: ALL_ID, name: 'All', packs }] : []),
    ...packs.map((p) => ({ id: p.id, name: p.name, packs: [p] })),
  ]
}

// Без входу — екран входу; після входу — календар.
export default function App() {
  // undefined — ще перевіряємо сесію; null — не увійшла.
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [recovery, setRecovery] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      // Перехід за посиланням з листа «скинути пароль» — спершу новий пароль.
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return null
  if (recovery) return <NewPasswordScreen onDone={() => setRecovery(false)} />
  if (!session) return <AuthScreen />
  return <SignedIn session={session} />
}

function SignedIn({ session }: { session: Session }) {
  const defaultCurrency = (session.user.user_metadata?.currency as string | undefined) ?? 'EUR'
  return (
    <CurrentUser.Provider value={session.user}>
      <Calendars defaultCurrency={defaultCurrency} />
    </CurrentUser.Provider>
  )
}

function Calendars({ defaultCurrency }: { defaultCurrency: string }) {
  // undefined — ще вантажимо; помилку показуємо текстом замість календаря.
  const [packs, setPacks] = useState<Pack[] | undefined>(undefined)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)

  const reload = () =>
    loadPacks()
      .then(setPacks)
      .catch((e: unknown) => setLoadError(e instanceof Error ? e.message : String(e)))

  useEffect(() => {
    reload()
  }, [])

  if (loadError) return <p className="p-6 text-sm text-error">{loadError}</p>
  if (!packs) return null

  const curtains = toCurtains(packs)
  // Поки нічого не вибрано: є календарі — відкритий останній з них; немає — «+ New».
  const fallbackId = packs.length ? packs[packs.length - 1].id : NEW_ID
  const currentId = curtains.some((c) => c.id === openId) ? openId : fallbackId

  // Календарі чергуються сірий / білий, починаючи з сірого.
  // «+ New» — біла; лише поки календарів немає, перший створюється на сірому:
  // він і стане першим, сірим календарем.
  const items: CurtainItem[] = curtains.map((c, i) => ({
    id: c.id,
    label: c.name,
    bg: c.id === NEW_ID ? (packs.length ? 'bg-paper' : 'bg-strip') : (i - 1) % 2 === 0 ? 'bg-strip' : 'bg-paper',
    body:
      c.id === NEW_ID ? (
        <NewCurtainBody
          defaultCurrency={defaultCurrency}
          existingNames={packs.map((p) => p.name)}
          onCreated={async (id) => {
            await reload()
            setOpenId(id)
          }}
        />
      ) : (
        <CurtainBody curtain={c} onChanged={reload} />
      ),
  }))

  return <CurtainRow items={items} openId={currentId ?? fallbackId} onOpen={setOpenId} />
}

// Верхній рядок: лого зліва, вихід і профіль справа (загальні налаштування — у профілі).
function TopBar() {
  const user = useContext(CurrentUser)
  const [profileOpen, setProfileOpen] = useState(false)
  const closeProfile = useCallback(() => setProfileOpen(false), [])
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-xs">Stillgot</span>
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => supabase.auth.signOut()} aria-label="Log out">
          <Logout />
        </button>
        {/* Профіль — спливаюче вікно під іконкою. */}
        <div className="relative flex">
          <button type="button" onClick={() => setProfileOpen((o) => !o)} aria-label="Profile">
            <User />
          </button>
          {user && <ProfileMenu user={user} open={profileOpen} onClose={closeProfile} />}
        </div>
      </div>
    </div>
  )
}

// Шторка «+ New»: та сама шапка, що в календаря, під лінією — форма.
function NewCurtainBody({
  defaultCurrency,
  existingNames,
  onCreated,
}: {
  defaultCurrency: string
  existingNames: string[]
  onCreated: (id: string) => void
}) {
  return (
    <div className="flex min-h-0 min-w-[320px] flex-1 flex-col overflow-auto px-6 pb-6">
      <TopBar />
      <header className="flex justify-end py-1">
        <h1 className="text-right text-6xl leading-[1.15] md:text-8xl md:leading-[1.15]">New calendar</h1>
      </header>
      <div className="border-t border-ink pt-10">
        <NewPackForm defaultCurrency={defaultCurrency} existingNames={existingNames} onCreated={onCreated} />
      </div>
    </div>
  )
}

function CurtainBody({ curtain, onChanged }: { curtain: Curtain; onChanged: () => Promise<void> }) {
  const totals = curtain.packs.map(countLessons).reduce(
    (s, c) => ({ done: s.done + c.done, planned: s.planned + c.planned, unscheduled: s.unscheduled + c.unscheduled }),
    { done: 0, planned: 0, unscheduled: 0 },
  )
  // Плашка «оплачено» — лише в шторці одного пакета; в «All» пакетів кілька.
  const pack = curtain.id === ALL_ID ? null : curtain.packs[0]

  return (
    // Усе вміщається в екран: скролу немає, календар забирає висоту, що лишилась.
    <div className="flex min-h-0 min-w-[320px] flex-1 flex-col overflow-hidden px-6 pb-6">
      <TopBar />

      {/* На вузькому екрані назва переноситься під плашку, щоб не обрізатись. */}
      {/* Відступ під шапкою дорівнює відступу над нею (від рядка з лого). */}
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-1">
        {pack ? <PaidBadge total={pack.total} paidOn={pack.paidOn} /> : <span />}
        <h1 className="text-right text-6xl leading-[1.15] md:text-8xl md:leading-[1.15]">{curtain.name}</h1>
      </header>

      {/* Лічильники: однаковий відступ від лінії зверху і до лінії знизу. */}
      <div className="flex gap-6 border-t border-ink py-3">
        <Counter label="Passed" value={totals.done} align="items-start" />
        <Counter label="Planned" value={totals.planned} align="items-center" muted />
        <Counter label="Not scheduled" value={totals.unscheduled} align="items-end" />
      </div>

      <MonthCalendar packs={curtain.packs} showPackNames={curtain.id === ALL_ID} onChanged={onChanged} />
    </div>
  )
}

// Чорна плашка: скільки занять оплачено і коли.
// Дати оплати може не бути (вона необов'язкова) — тоді плашка без дати.
function PaidBadge({ total, paidOn }: { total: number; paidOn: string | null }) {
  const [y, m, d] = paidOn?.split('-') ?? []
  return (
    <div className="flex w-56 shrink-0 items-baseline justify-between bg-ink p-2 text-paper">
      <span className="flex items-baseline gap-1">
        <span className="text-4xl tabular-nums">{total}</span>
        <span className="text-lg">Paid</span>
      </span>
      {y && (
        <span className="text-lg tabular-nums">
          {d}.{m}.{y.slice(2)}
        </span>
      )}
    </div>
  )
}

function Counter({ label, value, align, muted }: { label: string; value: number; align: string; muted?: boolean }) {
  return (
    <div className={`flex flex-1 flex-col gap-1 ${align} ${muted ? 'text-muted' : ''}`}>
      <span className="text-xs">{label}</span>
      <span className="text-4xl tabular-nums">{value}</span>
    </div>
  )
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

interface DayLesson {
  pack: string
  status: LessonStatus
}

// Календар місяця: тиждень з понеділка.
// День із пройденим заняттям — теплий сірий фон, сірий текст.
// День із запланованим — чорний фон, білий текст і олівець (правка).
//
// Клік по дню — спливаюче «Schedule class» біля дня: у календарі пакета одна кнопка,
// в «All» — по кнопці на кожен календар, у якого ще є вільні заняття й немає заняття цього дня.
function MonthCalendar({
  packs,
  showPackNames,
  onChanged,
}: {
  packs: Pack[]
  showPackNames: boolean
  onChanged: () => Promise<void>
}) {
  const today = new Date()
  const [month, setMonth] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const [picked, setPicked] = useState<string | null>(null)

  const byDate = new Map<string, DayLesson[]>()
  for (const p of packs) {
    for (const l of p.lessons) {
      byDate.set(l.date, [...(byDate.get(l.date) ?? []), { pack: p.name, status: l.status }])
    }
  }

  const first = new Date(month.y, month.m, 1)
  const daysInMonth = new Date(month.y, month.m + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7 // скільки порожніх клітинок до 1-го числа
  const cells: (number | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7) cells.push(null)

  const shift = (delta: number) =>
    setMonth(({ y, m }) => {
      const d = new Date(y, m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })

  return (
    <div className="flex min-h-0 flex-1 flex-col border-t border-ink text-sm">
      <div className="flex items-center gap-3 pt-3 md:gap-6">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous month">
            <ChevronLeft />
          </button>
          <span className="whitespace-nowrap text-lg md:text-2xl">
            {MONTHS[month.m]} {month.y}
          </span>
          <button type="button" onClick={() => shift(1)} aria-label="Next month">
            <ChevronRight />
          </button>
        </div>
        {/* Вибір виду (Month) і налаштування календаря — з макета, поки без дії. */}
        <div className="flex flex-1 items-center justify-end gap-2">
          <span className="text-base md:text-lg">Month</span>
          <ChevronDown />
        </div>
        <SettingsCog aria-label="Calendar settings" />
      </div>

      {/* Рядки тижнів ділять висоту, що лишилась, порівну — скільки б тижнів не було в місяці. */}
      <div
        className="grid min-h-0 flex-1 grid-cols-7"
        style={{ gridTemplateRows: `auto repeat(${cells.length / 7}, minmax(0, 1fr))` }}
      >
        {WEEKDAYS.map((d) => (
          <div key={d} className="pt-3 pb-1 text-xs text-weekday">
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          // Лінія між тижнями — у кожної клітинки, і порожньої, і зафарбованої, тож не переривається.
          if (day === null) return <div key={i} className="border-t border-line" />
          const key = toKey(month.y, month.m, day)
          const lessons = byDate.get(key) ?? []
          const planned = lessons.some((l) => l.status === 'planned')
          const passed = lessons.length > 0 && !planned
          const cell = planned ? 'bg-ink text-paper' : passed ? 'bg-passed text-muted' : ''
          const col = i % 7
          const row = Math.floor(i / 7)
          const lastRows = row >= cells.length / 7 - 2
          return (
            // Обгортка без overflow-hidden — щоб спливаюче вікно могло вийти за межі клітинки.
            <div key={i} className="relative min-h-0">
              <button
                type="button"
                onClick={() => setPicked(picked === key ? null : key)}
                className={`flex h-full w-full min-h-0 gap-1 overflow-hidden border-t border-line p-1 text-left md:p-2 ${
                  cell || 'hover:bg-ink/5'
                }`}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-base md:text-lg">{day}</span>
                  {lessons.map((l) => (
                    <span key={l.pack} className="truncate px-1">
                      {showPackNames ? l.pack : l.status === 'done' ? 'Passed' : 'Planned'}
                    </span>
                  ))}
                </span>
                {planned && <Pencil className="hidden shrink-0 md:block" aria-label="Edit lesson" />}
              </button>
              {picked === key && (
                <SchedulePopover
                  date={key}
                  packs={packs}
                  // Біля правого краю — вирівнюємо вправо, у двох нижніх тижнях — відкриваємо вгору.
                  className={`${col >= 5 ? 'right-0' : 'left-0'} ${lastRows ? 'bottom-full mb-1' : 'top-full mt-1'}`}
                  onClose={() => setPicked(null)}
                  onDone={async () => {
                    setPicked(null)
                    await onChanged()
                  }}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Спливаюче біля дня: дата і кнопки «Schedule class» — по одній на календар, якому ще можна.
function SchedulePopover({
  date,
  packs,
  className,
  onClose,
  onDone,
}: {
  date: string
  packs: Pack[]
  className: string
  onClose: () => void
  onDone: () => Promise<void>
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      // Клік по самій клітинці дня обробляє вона (закриває/відкриває).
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

  const [y, m, d] = date.split('-')
  const options = packs.map((p) => {
    const c = countLessons(p)
    const full = c.unscheduled === 0
    const taken = p.lessons.some((l) => l.date === date)
    return { pack: p, disabled: full || taken, note: taken ? 'Already on this day' : full ? 'All classes scheduled' : null }
  })

  const schedule = async (packId: string) => {
    setBusy(packId)
    setError(null)
    try {
      await scheduleLesson(packId, date)
      await onDone()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setBusy(null)
    }
  }

  return (
    <div ref={ref} className={`absolute z-20 w-64 border border-ink bg-paper text-ink ${className}`}>
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <span className="text-sm tabular-nums">
          {d}.{m}.{y.slice(2)}
        </span>
        <button type="button" onClick={onClose} aria-label="Close">
          <Close />
        </button>
      </div>
      {options.map(({ pack, disabled, note }) => (
        <div key={pack.id} className="border-t border-ink p-2">
          <button
            type="button"
            disabled={disabled || busy !== null}
            onClick={() => schedule(pack.id)}
            className="flex w-full items-center justify-between bg-ink p-2 text-left text-sm text-paper disabled:bg-passed disabled:text-muted"
          >
            <span className="truncate">{busy === pack.id ? 'Wait…' : packs.length > 1 ? `Schedule ${pack.name}` : 'Schedule class'}</span>
            <ArrowRight />
          </button>
          {note && <p className="pt-1 text-xs text-muted">{note}</p>}
        </div>
      ))}
      {error && <p className="border-t border-ink p-2 text-xs text-error">{error}</p>}
    </div>
  )
}

function toKey(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}
