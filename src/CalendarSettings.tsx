import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Close, SettingsCog } from 'pixelarticons/react'
import { Button, ErrorText, Field, SubmitButton } from './Auth'
import { deletePack, renamePack, type Pack } from './data'
import { friendlyError } from './errors'
import { t } from './i18n'
import { Done, MenuRow } from './MenuRow'
import { checkCalendarName } from './validateNewPack'

// Налаштування календаря — спливаюче вікно під шестернею, як профіль: заголовок і ✕, рядки під
// чорними лініями, відкритий лише один. Поки два рядки: перейменувати і видалити
// (specs/005-rename-delete-calendar). Закривається ✕, Esc або кліком поза вікном.

type Row = 'rename' | 'delete'

export function CalendarSettings({
  pack,
  otherNames,
  onChanged,
}: {
  pack: Pack
  otherNames: string[] // назви інших календарів людини — для перевірки E9
  onChanged: () => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [row, setRow] = useState<Row | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  // Закрите вікно забуває, що було розгорнуте: наступного разу — знову з початку.
  const close = () => {
    setOpen(false)
    setRow(null)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setRow(null)
      }
    }
    const onDown = (e: MouseEvent) => {
      if (ref.current?.contains(e.target as Node)) return
      setOpen(false)
      setRow(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])

  const toggle = (r: Row) => setRow((cur) => (cur === r ? null : r))

  return (
    <div ref={ref} className="relative flex">
      <button type="button" aria-label={t('calendarSettings.title')} onClick={() => (open ? close() : setOpen(true))}>
        <SettingsCog />
      </button>
      <div
        data-testid="calendar-settings"
        inert={!open}
        className={`absolute top-full right-0 z-20 mt-2 w-[24rem] max-w-[calc(100vw-3rem)] border border-strong on-light text-primary transition-[opacity,translate,visibility] duration-200 ease-out ${
          open ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-2 opacity-0'
        }`}
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <span className="truncate type-body-medium">{t('calendarSettings.title')}</span>
          <button type="button" onClick={close} aria-label={t('calendarSettings.close')}>
            <Close />
          </button>
        </div>
        <MenuRow label={t('calendarSettings.rename')} open={row === 'rename'} onToggle={() => toggle('rename')}>
          <RenameForm pack={pack} otherNames={otherNames} onChanged={onChanged} />
        </MenuRow>
        <MenuRow label={t('calendarSettings.delete')} open={row === 'delete'} onToggle={() => toggle('delete')}>
          <DeleteCalendar
            pack={pack}
            onDeleted={async () => {
              close()
              await onChanged()
            }}
          />
        </MenuRow>
      </div>
    </div>
  )
}

// Нова назва: ті самі перевірки, що у «+ New» (E8, E9) — під полем; помилка сервера — над кнопкою,
// поле не червоне. Змінюється лише назва.
function RenameForm({
  pack,
  otherNames,
  onChanged,
}: {
  pack: Pack
  otherNames: string[]
  onChanged: () => Promise<void>
}) {
  const [name, setName] = useState(pack.name)
  const [busy, setBusy] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setFieldError(null)
    setFormError(null)
    setSaved(false)
    const check = checkCalendarName(name, otherNames)
    if (!check.ok) return setFieldError(check.message)
    setBusy(true)
    try {
      await renamePack(pack.id, check.name)
      setName(check.name)
      await onChanged()
      setSaved(true)
    } catch (err) {
      setFormError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="flex flex-col gap-8" onSubmit={submit}>
      <Field
        label={t('calendarSettings.name')}
        type="text"
        value={name}
        onChange={(v) => {
          setName(v)
          setSaved(false)
        }}
        required={false}
        error={{ invalid: !!fieldError, message: fieldError ?? undefined }}
      />
      <ErrorText error={formError} />
      <SubmitButton busy={busy} busyLabel={t('calendarSettings.wait')}>
        {t('calendarSettings.saveName')}
      </SubmitButton>
      {saved && <Done>{t('calendarSettings.nameSaved')}</Done>}
    </form>
  )
}

// Видалення — у два кроки, як «Delete account»: пояснення і чорна кнопка, потім червона кнопка
// або «Cancel». До «Delete for good» нічого не видаляється.
function DeleteCalendar({ pack, onDeleted }: { pack: Pack; onDeleted: () => Promise<void> }) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deletePack(pack.id)
    } catch (err) {
      setBusy(false)
      return setError(friendlyError(err))
    }
    await onDeleted()
  }

  return (
    <div className="flex flex-col gap-8">
      <p className="type-body-medium">{t('calendarSettings.deleteWarning')}</p>
      {!asking ? (
        <Button onClick={() => setAsking(true)}>{t('calendarSettings.delete')}</Button>
      ) : (
        <div className="flex flex-col gap-4">
          <ErrorText error={error} />
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="flex items-center justify-between bg-error p-2 type-body-medium text-inverse disabled:bg-(--inactive) disabled:text-(color:--inactive-text)"
          >
            {busy ? t('calendarSettings.wait') : t('calendarSettings.deleteForGood')}
          </button>
          <button
            type="button"
            onClick={() => {
              setAsking(false)
              setError(null)
            }}
            className="self-start type-body-medium underline underline-offset-4"
          >
            {t('calendarSettings.cancel')}
          </button>
        </div>
      )}
    </div>
  )
}
