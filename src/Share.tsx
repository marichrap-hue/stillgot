import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Close, Share } from 'pixelarticons/react'
import { INPUT } from './Auth'
import { setShareToken, shareUrl, type Pack } from './data'
import { friendlyError } from './errors'

// Іконка «поділитися» біля налаштувань календаря. По кліку — вікно під нею:
// немає посилання — «Create link»; є — посилання, «Copy link» і «Stop sharing»
// (старе посилання перестає працювати). За посиланням календар видно без входу і лише для перегляду.
// Стиль — як у вікна «Schedule session»: біле, чорна рамка, без заокруглень.
export function ShareButton({ pack, onChanged }: { pack: Pack; onChanged: () => Promise<void> }) {
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])

  const run = async (token: string | null) => {
    setBusy(true)
    setError(null)
    setCopied(false)
    try {
      await setShareToken(pack.id, token)
      await onChanged()
    } catch (e) {
      setError(friendlyError(e))
    } finally {
      setBusy(false)
    }
  }

  const url = pack.shareToken ? shareUrl(pack.shareToken) : null

  const copy = async () => {
    if (!url) return
    await navigator.clipboard.writeText(url)
    setCopied(true)
  }

  return (
    <div ref={ref} className="relative flex">
      <button type="button" aria-label="Share calendar" onClick={() => setOpen((o) => !o)}>
        <Share />
      </button>
      {open && (
        <div className="absolute top-full right-0 z-30 mt-2 w-80 border border-strong on-light text-primary">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <span className="type-body-medium">Share for viewing</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close">
              <Close />
            </button>
          </div>

          <div className="flex flex-col gap-4 border-t border-strong px-3 pt-4 pb-3">
            {url ? (
              <>
                <input
                  readOnly
                  value={url}
                  onFocus={(e) => e.target.select()}
                  aria-label="Link"
                  className={`w-full border-b border-strong ${INPUT}`}
                />
                <button
                  type="button"
                  onClick={copy}
                  className="flex items-center justify-between bg-surface-inverse p-2 text-left type-body-medium text-inverse"
                >
                  <span>{copied ? 'Copied' : 'Copy link'}</span>
                  <ArrowRight />
                </button>
                <button
                  type="button"
                  onClick={() => run(null)}
                  disabled={busy}
                  className="self-start type-body-medium underline underline-offset-4 disabled:text-secondary"
                >
                  {busy ? 'Wait…' : 'Stop sharing'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => run(crypto.randomUUID())}
                disabled={busy}
                className="flex items-center justify-between bg-surface-inverse p-2 text-left type-body-medium text-inverse disabled:bg-(--inactive) disabled:text-(color:--inactive-text)"
              >
                <span>{busy ? 'Wait…' : 'Create link'}</span>
                <ArrowRight />
              </button>
            )}
            {error && <p className="type-caption text-error">{error}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
