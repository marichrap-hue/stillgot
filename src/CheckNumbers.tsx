import { useEffect, useId, useRef, type KeyboardEvent } from 'react'
import { Button } from './Button'
import { Field } from './Field'
import { t } from './i18n'
import { popupView, type Popup } from './packNumbers'
import { PopupHeader } from './Popup'
import { NUMBER_FIELDS, NUMBER_LOOK, type NumberField } from './validateNewPack'

// Вікно «Sessions don't divide evenly» поверх форми «+ New» (спец «Amount, sessions and price»).
// Дизайн-система: Dialog на Scrim, поля Field, вибір Option (вигляд B), одна чорна кнопка Apply.
// Рідний <dialog> через showModal(): сторінка позаду неактивна, Tab лишається всередині, Esc закриває.

const FOCUSABLE = 'button:not(:disabled), input:not([type="radio"]):not(:disabled), input[type="radio"]:checked'

const ERROR_TEXT: Record<NumberField, Parameters<typeof t>[0]> = {
  amount: 'errors.amountMissing',
  price: 'errors.priceMissing',
  sessions: 'errors.sessionsNotWhole',
}

export function CheckNumbers({
  popup,
  onChange,
  onApply,
  onClose,
}: {
  popup: Popup
  onChange: (popup: Popup) => void
  onApply: () => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const firstInput = useRef<HTMLInputElement>(null)
  const id = useId()
  const view = popupView(popup)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    firstInput.current?.focus()
    return () => dialog.close()
  }, [])

  // Tab по колу всередині вікна: з останнього — на перший, з першого (Shift+Tab) — на останній.
  const keepTabInside = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab' || !ref.current) return
    const all = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
    const edge = e.shiftKey ? all[0] : all[all.length - 1]
    if (document.activeElement !== edge) return
    e.preventDefault()
    ;(e.shiftKey ? all[all.length - 1] : all[0]).focus()
  }

  const none = '—'
  const options = [
    {
      choice: 'keepAmount' as const,
      label: t('checkNumbers.keepAmount', { amount: view.errors.amount ? none : popup.amount }),
      result: t('checkNumbers.priceBecomes', { price: view.priceResult ?? none }),
    },
    {
      choice: 'keepPrice' as const,
      label: t('checkNumbers.keepPrice', { price: view.errors.price ? none : popup.price }),
      result: t('checkNumbers.amountBecomes', { amount: view.amountResult ?? none }),
    },
  ]

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-question`}
      onKeyDown={keepTabInside}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="m-auto w-[28rem] max-w-[calc(100vw-3rem)] border border-strong on-light p-0 text-primary backdrop:bg-surface-inverse/25"
    >
      <PopupHeader closeLabel={t('checkNumbers.close')} onClose={onClose}>
        <h2 id={`${id}-title`} className="type-body-medium">
          {t('checkNumbers.title')}
        </h2>
      </PopupHeader>
      <form
        className="flex flex-col gap-6 border-t border-strong p-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (view.valid) onApply()
        }}
      >
        <p id={`${id}-question`} className="type-body-medium">
          {t('checkNumbers.question', popup.question)}
        </p>
        <div className="flex flex-col gap-6 sm:grid sm:grid-cols-3">
          {/* Порядок — той самий, що у формі. */}
          {NUMBER_FIELDS.map((name, i) => (
            <Field
              key={name}
              label={t(NUMBER_LOOK[name].label)}
              placeholder={NUMBER_LOOK[name].placeholder}
              type="text"
              inputMode={NUMBER_LOOK[name].inputMode}
              required={false}
              value={popup[name]}
              onChange={(v) => onChange({ ...popup, [name]: v })}
              inputRef={i === 0 ? firstInput : undefined}
              error={{ invalid: view.errors[name], message: view.errors[name] ? t(ERROR_TEXT[name]) : undefined }}
            />
          ))}
        </div>
        {/* Числа вже збігаються — вибирати нічого. */}
        {!view.matching && (
          <fieldset className="flex flex-col rounded-control border border-strong">
            {options.map((o, i) => {
              const chosen = popup.choice === o.choice
              const look = !view.valid ? 'bg-surface-grey text-secondary' : chosen ? 'bg-surface-inverse text-inverse' : 'cursor-pointer bg-surface-light text-primary'
              return (
                <label
                  key={o.choice}
                  className={`flex flex-col p-3 outline-offset-2 first-of-type:rounded-t-control last-of-type:rounded-b-control outline-strong has-[:focus-visible]:outline ${
                    i > 0 ? 'border-t border-strong' : ''
                  } ${look}`}
                >
                  <input
                    type="radio"
                    name={`${id}-choice`}
                    className="sr-only"
                    checked={chosen}
                    onChange={() => onChange({ ...popup, choice: o.choice })}
                  />
                  <span className="type-caption">{o.label}</span>
                  <span className="sr-only"> — </span>
                  <span className="type-body-large">{o.result}</span>
                </label>
              )
            })}
          </fieldset>
        )}
        <Button type="submit" disabled={!view.valid}>
          {t('checkNumbers.apply')}
        </Button>
      </form>
    </dialog>
  )
}
