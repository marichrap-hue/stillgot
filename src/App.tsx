import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { Session, User as AuthUser } from '@supabase/supabase-js'
import {
  ChevronLeft,
  ChevronRight,
  Logout,
  Pencil,
  User,
} from 'pixelarticons/react'
import { AuthScreen, NewPasswordScreen } from './Auth'
import { IconButton } from './Button'
import { CalendarSettings } from './CalendarSettings'
import { CurtainRow, type CurtainItem } from './Curtains'
import { NewPackForm } from './NewPack'
import { ProfileMenu } from './Profile'
import { MONTHS_SHORT } from './months'
import { ViewMenu } from './ViewMenu'
import { dayLines, useDayLines } from './dayLines'
import { countSessions, loadPacks, loadSharedPack, type Pack, type SessionStatus } from './data'
import { localDay, withStatusesAt } from './sessionState'
import { friendlyError } from './errors'
import { t } from './i18n'
import { SchedulePanel } from './Schedule'
import { ShareButton } from './Share'
import { supabase } from './supabase'

// Розкладка — за макетом у Figma «StillGot»; кольори, текст і компоненти — docs/design-system.md.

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

  // Посилання «для перегляду» (?view=…) відкривається без входу — і для гостя, і для власниці.
  const viewToken = new URLSearchParams(window.location.search).get('view')
  if (viewToken) return <SharedView token={viewToken} />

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
  // Форма «+ New» після створення календаря своє відслужила: `formUsed` — чекає заміни на чисту.
  const [formUsed, setFormUsed] = useState(false)
  const [formKey, setFormKey] = useState(0)

  // «Сьогодні» для дати оплати в «+ New». Оновлюється щоразу, коли людина повертається до форми:
  // відкрила шторку, повернулась на вкладку, форма відкрилась сама після видалення календаря.
  const [today, setToday] = useState(() => localDay(new Date()))
  const refreshToday = () => setToday(localDay(new Date()))

  const reload = () =>
    loadPacks()
      .then(setPacks)
      .catch((e: unknown) => setLoadError(friendlyError(e)))

  useEffect(() => {
    reload()
  }, [])
  useOnReturn(() => {
    refreshToday()
    setPacks((p) => p && withStatusesAt(p, new Date()))
  })

  if (loadError) return <p className="p-6 type-body-medium text-error">{loadError}</p>
  if (!packs) return null

  const curtains = toCurtains(packs)
  // Поки нічого не вибрано: є календарі — відкритий останній з них; немає — «+ New».
  const fallbackId = packs.length ? packs[packs.length - 1].id : NEW_ID
  const currentId = curtains.some((c) => c.id === openId) ? openId : fallbackId

  // Чиста форма — лише коли «+ New» знову відкривають (або вона відкрилась сама): поки шторка
  // зачиняється, введене в ній ще видно, і зникати на очах воно не має.
  if (formUsed && currentId === NEW_ID) {
    setFormUsed(false)
    setFormKey(formKey + 1)
  }

  // Календарі чергуються сірий / білий, починаючи з сірого.
  // «+ New» — біла; лише поки календарів немає, перший створюється на сірому:
  // він і стане першим, сірим календарем.
  const items: CurtainItem[] = curtains.map((c, i) => ({
    id: c.id,
    label: c.name,
    bg: c.id === NEW_ID ? (packs.length ? 'on-light' : 'on-grey') : (i - 1) % 2 === 0 ? 'on-grey' : 'on-light',
    body:
      c.id === NEW_ID ? (
        <NewCurtainBody
          key={formKey}
          today={today}
          defaultCurrency={defaultCurrency}
          existingNames={packs.map((p) => p.name)}
          onCreated={async (id) => {
            await reload()
            setOpenId(id)
            setFormUsed(true)
          }}
        />
      ) : (
        <CurtainBody
          curtain={c}
          otherNames={packs.filter((p) => p.id !== c.id).map((p) => p.name)}
          onChanged={() => {
            refreshToday()
            return reload()
          }}
        />
      ),
  }))

  return (
    <CurtainRow
      items={items}
      openId={currentId ?? fallbackId}
      onOpen={(id) => {
        refreshToday()
        setOpenId(id)
      }}
    />
  )
}

// Коли людина повертається на відкриту сторінку (вкладка знову видима або вікно в фокусі), стани
// занять рахуються наново: заняття, що тим часом минули, стають «Passed» без запиту до сервера.
function useOnReturn(onReturn: () => void) {
  const latest = useRef(onReturn)
  useEffect(() => {
    latest.current = onReturn
  })
  useEffect(() => {
    const handle = () => {
      if (document.visibilityState === 'visible') latest.current()
    }
    document.addEventListener('visibilitychange', handle)
    window.addEventListener('focus', handle)
    return () => {
      document.removeEventListener('visibilitychange', handle)
      window.removeEventListener('focus', handle)
    }
  }, [])
}

// Календар за посиланням: та сама шторка, лише для перегляду — дні не клікаються,
// немає профілю, налаштувань і «поділитися».
function SharedView({ token }: { token: string }) {
  // undefined — вантажимо; null — посилання вимкнули або воно хибне.
  const [pack, setPack] = useState<Pack | null | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    loadSharedPack(token)
      .then(setPack)
      .catch((e: unknown) => setError(friendlyError(e)))
  }, [token])
  useOnReturn(() => setPack((p) => p && withStatusesAt([p], new Date())[0]))

  if (error) return <p className="p-6 type-body-medium text-error">{error}</p>
  if (pack === undefined) return null
  if (pack === null)
    return (
      <div className="flex h-dvh flex-col on-grey px-6">
        <div className="py-2 type-caption">Stillgot</div>
        <p className="border-t border-strong pt-6 type-body-large">This link no longer works.</p>
      </div>
    )
  return (
    <div className="flex h-dvh on-grey">
      <CurtainBody curtain={{ id: pack.id, name: pack.name, packs: [pack] }} readOnly />
    </div>
  )
}

// Верхній рядок: лого зліва, вихід і профіль справа (загальні налаштування — у профілі).
function TopBar() {
  const user = useContext(CurrentUser)
  const [profileOpen, setProfileOpen] = useState(false)
  const closeProfile = useCallback(() => setProfileOpen(false), [])
  return (
    <div className="flex items-center justify-between py-2">
      <span className="type-caption">Stillgot</span>
      <div className="flex items-center gap-4">
        <IconButton onClick={() => supabase.auth.signOut()} label="Log out">
          <Logout />
        </IconButton>
        {/* Профіль — спливаюче вікно під іконкою. */}
        <div className="relative flex">
          <IconButton onClick={() => setProfileOpen((o) => !o)} label="Profile">
            <User />
          </IconButton>
          {user && <ProfileMenu user={user} open={profileOpen} onClose={closeProfile} />}
        </div>
      </div>
    </div>
  )
}

// Шторка «+ New»: та сама шапка, що в календаря, під лінією — форма.
function NewCurtainBody({
  today,
  defaultCurrency,
  existingNames,
  onCreated,
}: {
  today: string
  defaultCurrency: string
  existingNames: string[]
  onCreated: (id: string) => void
}) {
  return (
    <div className="flex min-h-0 min-w-[320px] flex-1 flex-col overflow-auto px-6 pb-6">
      <TopBar />
      <header className="flex justify-end py-1">
        <h1 className="max-w-full text-right wrap-break-word type-display">New calendar</h1>
      </header>
      <div className="border-t border-strong pt-10">
        <NewPackForm
          today={today}
          defaultCurrency={defaultCurrency}
          existingNames={existingNames}
          onCreated={onCreated}
        />
      </div>
    </div>
  )
}

function CurtainBody({
  curtain,
  otherNames = [],
  onChanged,
  readOnly,
}: {
  curtain: Curtain
  otherNames?: string[] // назви інших календарів — для перевірки нової назви (E9)
  onChanged?: () => Promise<void>
  readOnly?: boolean
}) {
  const totals = curtain.packs.map(countSessions).reduce(
    (s, c) => ({ done: s.done + c.done, planned: s.planned + c.planned, unscheduled: s.unscheduled + c.unscheduled }),
    { done: 0, planned: 0, unscheduled: 0 },
  )
  // Плашка «оплачено» — лише в шторці одного пакета; в «All» пакетів кілька.
  const pack = curtain.id === ALL_ID ? null : curtain.packs[0]

  return (
    // Усе вміщається в екран: скролу немає, календар забирає висоту, що лишилась.
    <div className="flex min-h-0 min-w-[320px] flex-1 flex-col overflow-hidden px-6 pb-6">
      {readOnly ? (
        <div className="flex items-center justify-between py-2 type-caption">
          <span>Stillgot</span>
          <span className="text-secondary">View only</span>
        </div>
      ) : (
        <TopBar />
      )}

      {/* На вузькому екрані назва переноситься під плашку, щоб не обрізатись. */}
      {/* Відступ під шапкою дорівнює відступу над нею (від рядка з лого). */}
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-1">
        {pack ? <PaidBadge total={pack.total} paidOn={pack.paidOn} /> : <span />}
        <h1 className="max-w-full text-right wrap-break-word type-display">{curtain.name}</h1>
      </header>

      {/* Лічильники: однаковий відступ від лінії зверху і до лінії знизу. */}
      <div className="flex gap-6 border-t border-strong py-3">
        <Counter label="Passed" value={totals.done} align="items-start" muted />
        <Counter label="Planned" value={totals.planned} align="items-center" />
        <Counter label="Not scheduled" value={totals.unscheduled} align="items-end" />
      </div>

      <MonthCalendar
        packs={curtain.packs}
        showPackNames={curtain.id === ALL_ID}
        sharePack={pack}
        otherNames={otherNames}
        readOnly={readOnly}
        onChanged={onChanged ?? (async () => {})}
      />
    </div>
  )
}

// Чорна плашка: скільки занять оплачено і коли.
// Дати оплати може не бути (вона необов'язкова) — тоді плашка без дати.
function PaidBadge({ total, paidOn }: { total: number; paidOn: string | null }) {
  const [y, m, d] = paidOn?.split('-') ?? []
  return (
    <div className="flex w-56 shrink-0 items-baseline justify-between rounded-control bg-surface-inverse p-2 text-inverse">
      <span className="flex items-baseline gap-1">
        <span className="type-headline tabular-nums">{total}</span>
        <span className="type-body-large">Paid</span>
      </span>
      {y && (
        <span className="type-body-large tabular-nums">
          {d}.{m}.{y.slice(2)}
        </span>
      )}
    </div>
  )
}

// Сірий (muted) — те, що минуло: як день у календарі.
function Counter({ label, value, align, muted }: { label: string; value: number; align: string; muted?: boolean }) {
  return (
    <div className={`flex flex-1 flex-col gap-1 ${align}`}>
      <span className={`type-caption ${muted ? 'text-secondary' : ''}`}>{label}</span>
      <span className={`type-headline tabular-nums ${muted ? 'text-muted' : ''}`}>{value}</span>
    </div>
  )
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

interface DaySession {
  id: string
  pack: string
  status: SessionStatus
  time: string | null
}

// Календар місяця: тиждень з понеділка.
// День із пройденим заняттям — теплий сірий фон, сірий текст.
// День із запланованим — чорний фон, білий текст і олівець (правка).
//
// Клік по дню — спливаюче «Schedule session» біля дня: у календарі пакета одна кнопка,
// в «All» — по кнопці на кожен календар, у якого ще є вільні заняття й немає заняття цього дня.
function MonthCalendar({
  packs,
  showPackNames,
  sharePack,
  otherNames,
  readOnly,
  onChanged,
}: {
  packs: Pack[]
  showPackNames: boolean
  sharePack: Pack | null // календар одного пакета — ним можна поділитися й налаштувати його; в «All» — null
  otherNames: string[]
  readOnly?: boolean // перегляд за посиланням: дні не клікаються, без налаштувань і «поділитися»
  onChanged: () => Promise<void>
}) {
  // Відкривається поточний місяць.
  const [month, setMonth] = useState(() => {
    const today = new Date()
    return { y: today.getFullYear(), m: today.getMonth() }
  })
  const [picked, setPicked] = useState<string | null>(null)

  const grid = useRef<HTMLDivElement>(null)
  const { lines, phone } = useDayLines(grid)

  const byDate = new Map<string, DaySession[]>()
  for (const p of packs) {
    for (const s of p.sessions) {
      byDate.set(s.date, [...(byDate.get(s.date) ?? []), { id: s.id, pack: p.name, status: s.status, time: s.startTime }])
    }
  }

  // За часом, без часу — в кінці, як у вікні дня.
  for (const list of byDate.values()) list.sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'))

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
    <div className="flex min-h-0 flex-1 flex-col border-t border-strong type-body-medium">
      <div className="flex items-center gap-3 pt-3 md:gap-6">
        <div className="flex items-center gap-2">
          <IconButton onClick={() => shift(-1)} label="Previous month">
            <ChevronLeft />
          </IconButton>
          {/* Місце під назву — завжди за найдовшим місяцем, тож стрілки не рухаються (на телефоні назва скорочена, місце — за нею самою). */}
          <span className="grid justify-items-center whitespace-nowrap type-title-large">
            <span className="col-start-1 row-start-1 hidden md:block">
              {MONTHS[month.m]} {month.y}
            </span>
            {/* Телефон: з повною назвою шестерня не вміщується в екран. */}
            <span className="md:hidden">
              {MONTHS_SHORT[month.m]} {month.y}
            </span>
            {MONTHS.map((name) => (
              <span
                key={name}
                aria-hidden
                data-name={`${name} 0000`}
                className="invisible col-start-1 row-start-1 hidden before:content-[attr(data-name)] md:block"
              />
            ))}
          </span>
          <IconButton onClick={() => shift(1)} label="Next month">
            <ChevronRight />
          </IconButton>
        </div>
        <div className="ml-auto">
          <ViewMenu />
        </div>
        {/* «Поділитися» і налаштування — лише в календаря одного пакета: в «All» їх немає. */}
        {!readOnly && sharePack && (
          <div className="relative flex items-center gap-3 md:gap-4">
            <ShareButton pack={sharePack} onChanged={onChanged} />
            <CalendarSettings pack={sharePack} otherNames={otherNames} onChanged={onChanged} />
          </div>
        )}
      </div>

      {/* Рядки тижнів ділять висоту, що лишилась, порівну — скільки б тижнів не було в місяці. */}
      <div
        ref={grid}
        className="grid min-h-0 flex-1 grid-cols-7"
        style={{ gridTemplateRows: `auto repeat(${cells.length / 7}, minmax(0, 1fr))` }}
      >
        {WEEKDAYS.map((d) => (
          <div key={d} className="pt-3 pb-1 type-caption text-secondary">
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          // Лінія між тижнями — у кожної клітинки, і порожньої, і зафарбованої, тож не переривається.
          if (day === null) return <div key={i} className="border-t border-subtle" />
          const key = toKey(month.y, month.m, day)
          const daySessions = byDate.get(key) ?? []
          const planned = daySessions.some((s) => s.status === 'planned')
          const passed = daySessions.length > 0 && !planned
          // На телефоні заняття — це лише час; якщо часу немає, замість порожнього рядка — кількість.
          const noTime = phone && daySessions.length > 1 && daySessions.some((s) => !s.time)
          const { shown, more, total } = dayLines(daySessions.length, noTime ? 1 : lines)
          // Наведений і натиснутий: запланований світлішає, інші мають сіру рамку. Фокус — чорна рамка, на чорному біла.
          const cell = planned
            ? '-outline-offset-3 outline-inverse bg-surface-inverse text-inverse enabled:hover:bg-surface-inverse-hover enabled:active:bg-surface-inverse-hover'
            : `-outline-offset-1 outline-field enabled:hover:outline-1 enabled:active:outline-1 focus-visible:outline-strong ${passed ? 'bg-(--day-passed) text-secondary' : ''}`
          return (
            // Обгортка без overflow-hidden — щоб спливаюче вікно могло вийти за межі клітинки.
            <div key={i} className="relative min-h-0">
              <button
                type="button"
                disabled={readOnly}
                onClick={() => setPicked(picked === key ? null : key)}
                className={`flex h-full w-full min-h-0 gap-1 overflow-hidden border-t border-subtle p-1 text-left enabled:cursor-pointer focus-visible:outline-1 md:p-2 ${cell}`}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="type-body-large">{day}</span>
                  <span data-sessions className="flex flex-col md:gap-1">
                    {/* Що не вмістилося, екранний диктор усе одно читає. */}
                    {daySessions.map((s, n) => (
                      <span key={s.id} className={n < shown ? 'shrink-0 truncate' : 'sr-only'}>
                        {s.time && <span className="tabular-nums">{s.time} </span>}
                        {/* На телефоні видно лише час: решту каже колір дня, а повністю — вікно дня. */}
                        <span className="max-md:sr-only">{showPackNames ? s.pack : s.status === 'done' ? 'Passed' : 'Planned'}</span>
                      </span>
                    ))}
                    {(more || total) && (
                      <span aria-hidden className="shrink-0 truncate tabular-nums">
                        {total ? `×${total}` : phone ? `+${more}` : t('grid.more', { count: String(more) })}
                      </span>
                    )}
                  </span>
                </span>
                {planned && !readOnly && <Pencil className="hidden shrink-0 md:block" aria-label={t('grid.editSession')} />}
              </button>
              {picked === key && (
                <SchedulePanel
                  date={key}
                  packs={packs}
                  onClose={() => setPicked(null)}
                  onDone={async () => {
                    setPicked(null)
                    await onChanged()
                  }}
                  onChanged={onChanged}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function toKey(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}
