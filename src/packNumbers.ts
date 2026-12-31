import { num, type NumberField } from './validateNewPack'

// Правила форми «+ New»: сума, кількість занять і ціна за заняття (спец «Amount, sessions and price»).
// Тут лише числа, без екрана: форма передає подію «людина вийшла з поля» й показує, що повернулось.
//
// – Два числа дають третє: сума = заняття × ціна.
// – Заповнені всі три: змінили заняття → ціна йде за ними; змінили ціну → заняття; змінили суму → заняття,
//   ціна лишається. Сума — те, що реально заплатили, сама не змінюється ніколи.
// – Заняття завжди ціле. Якщо виходить дріб, у форму він не йде: відкривається вікно
//   «Sessions don't divide evenly», де людина вибирає, що лишити — суму чи ціну.

// Числа форми (data-model.md, Form.*). Значення — рядки, як у полях.
export interface FormNumbers {
  amount: string
  price: string
  sessions: string
  // Перше поле, в яке людина щось ввела: після закриття вікна лишається лише воно.
  filledFirst: NumberField | null
  // Поле, значення якого пораховане, а не введене.
  calculated: NumberField | null
  // Значення, з якими вже все пораховано: вийшли з поля без змін — нічого не робимо.
  seen: Record<NumberField, string>
}

// Вікно (data-model.md, Popup.*).
export interface Popup {
  amount: string
  price: string
  sessions: string
  choice: 'keepAmount' | 'keepPrice'
  // Числа в питанні — ті, з якими вікно відкрилось.
  question: { amount: string; price: string; exact: string; sessions: string }
  // Поле, з якого людина вийшла: туди повертається фокус.
  from: NumberField
}

// Порядок розрахунку. Це не порядок полів на екрані (той — NUMBER_FIELDS).
const FIELDS: NumberField[] = ['amount', 'price', 'sessions']

export function emptyForm(): FormNumbers {
  return {
    amount: '',
    price: '',
    sessions: '',
    filledFirst: null,
    calculated: null,
    seen: { amount: '', price: '', sessions: '' },
  }
}

// Гроші: не більше двох знаків, без хвоста нулів (750, 62.5, 107.14).
export function money(n: number): string {
  return String(Math.round(n * 100) / 100)
}

// Точний результат у питанні: до трьох знаків (9.375, 10.667).
function exact(n: number): string {
  return String(Math.round(n * 1000) / 1000)
}

// Ціле з урахуванням похибки дробів (0.1 × 3).
function isWhole(n: number): boolean {
  return Math.abs(n - Math.round(n)) < 1e-9
}

// До найближчого цілого, половина вгору, не менше 1.
function roundSessions(n: number): number {
  return Math.max(1, Math.floor(n + 0.5 + 1e-9))
}

// Значення, придатне для розрахунку: гроші > 0; заняття — ціле ≥ 1.
function valueOf(form: Pick<FormNumbers, NumberField>, field: NumberField): number | null {
  const n = num(form[field])
  if (n === null || n <= 0) return null
  if (field === 'sessions' && !isWhole(n)) return null
  return n
}

// Людина вийшла з поля `field` (Tab, клік деінде, «Create calendar»).
export function leaveField(input: FormNumbers, field: NumberField): { form: FormNumbers; popup: Popup | null } {
  if (input[field] === input.seen[field]) return { form: input, popup: null }
  let form: FormNumbers = { ...input }
  const filledBefore = FIELDS.filter((f) => f !== field && valueOf(input.seen, f) !== null)

  // Порожнє поле: пораховане з нього теж стирається; з одного поля нічого не рахуємо.
  if (input[field].trim() === '') {
    if (form.calculated && form.calculated !== field) form[form.calculated] = ''
    form.calculated = null
    if (FIELDS.every((f) => form[f].trim() === '')) form.filledFirst = null
    return { form: done(form), popup: null }
  }
  if (!form.filledFirst) form.filledFirst = field

  const value = valueOf(form, field)
  if (value === null) return { form: done(form), popup: null }
  const others = FIELDS.filter((f) => f !== field && valueOf(form, f) !== null)
  if (others.length === 0) return { form: done(form), popup: null }

  // Що рахувати: два заповнені — третє; усі три — за правилами FR-002–FR-004.
  let target: NumberField
  if (filledBefore.length === 2 && others.length === 2) {
    target = field === 'sessions' ? 'price' : 'sessions'
  } else if (others.length === 1) {
    target = FIELDS.find((f) => f !== field && f !== others[0])!
    // Введене людиною (навіть хибне, як ціна 0) не перезаписуємо: помилку покаже «Create calendar».
    if (form[target].trim() !== '' && form.calculated !== target) return { form: done(form), popup: null }
  } else {
    target =
      form.calculated && form.calculated !== field ? form.calculated : field === 'sessions' ? 'price' : 'sessions'
  }

  const a = valueOf(form, 'amount')
  const p = valueOf(form, 'price')
  const s = valueOf(form, 'sessions')
  if (target === 'price') form.price = money(a! / s!)
  else if (target === 'amount') form.amount = money(s! * p!)
  else {
    const result = a! / p!
    if (!isWhole(result)) {
      const rounded = String(roundSessions(result))
      const popup: Popup = {
        amount: money(a!),
        price: money(p!),
        sessions: rounded,
        choice: 'keepAmount',
        question: { amount: money(a!), price: money(p!), exact: exact(result), sessions: rounded },
        from: field,
      }
      return { form: done(form), popup }
    }
    form.sessions = String(Math.round(result))
  }
  form.calculated = target
  return { form: done(form), popup: null }
}

function done(form: FormNumbers): FormNumbers {
  return { ...form, seen: { amount: form.amount, price: form.price, sessions: form.sessions } }
}

// Що показати у вікні: помилки полів, результати варіантів, чи збігаються числа.
export function popupView(p: Popup) {
  const a = valueOf(p, 'amount')
  const pr = valueOf(p, 'price')
  const s = valueOf(p, 'sessions')
  const errors = { amount: a === null, price: pr === null, sessions: s === null }
  if (a === null || pr === null || s === null)
    return { errors, valid: false, matching: false, priceResult: null, amountResult: null }
  return {
    errors,
    valid: true,
    // Заняття × ціна вже дають суму — вибирати нічого.
    matching: Math.abs(s * pr - a) < 0.005,
    priceResult: money(a / s),
    amountResult: money(s * pr),
  }
}

// «Apply»: вибране йде у форму.
export function applyPopup(form: FormNumbers, p: Popup): FormNumbers {
  const view = popupView(p)
  if (!view.valid) return form
  const sessions = String(Math.round(Number(p.sessions.replace(',', '.'))))
  const amount = money(valueOf(p, 'amount')!)
  const price = money(valueOf(p, 'price')!)
  const next: FormNumbers = view.matching
    ? { ...form, amount, price, sessions, calculated: null }
    : p.choice === 'keepAmount'
      ? { ...form, amount, sessions, price: view.priceResult!, calculated: 'price' }
      : { ...form, price, sessions, amount: view.amountResult!, calculated: 'amount' }
  return done(next)
}

// Закрили вікно (хрестик чи Esc): лишається тільки поле, заповнене першим.
export function closePopup(form: FormNumbers): FormNumbers {
  const next: FormNumbers = { ...form, calculated: null }
  for (const f of FIELDS) if (f !== form.filledFirst) next[f] = ''
  return done(next)
}
