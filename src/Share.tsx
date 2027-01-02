import { useEffect, useRef, useState } from 'react'
import { Share } from 'pixelarticons/react'
import { Button, IconButton } from './Button'
import { Frame } from './Field'
import { setShareToken, shareUrl, type Pack } from './data'
import { friendlyError } from './errors'
import { PopupHeader } from './Popup'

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
    // На телефоні вікно стає за правим краєм усього ряду іконок, а не під самою іконкою: інакше воно вилазить за екран.
    <div ref={ref} className="flex md:relative">
      <IconButton area="tight-on-phone" label="Share calendar" onClick={() => setOpen((o) => !o)}>
        <Share />
      </IconButton>
      {open && (
        <div className="absolute top-full right-0 z-30 mt-2 w-80 border border-strong on-light text-primary">
          <PopupHeader onClose={() => setOpen(false)}>
            <span className="type-body-medium">Share for viewing</span>
          </PopupHeader>

          <div className="flex flex-col gap-6 border-t border-strong p-4">
            {url ? (
              <>
                <Frame>
                  <input
                    readOnly
                    value={url}
                    onFocus={(e) => e.target.select()}
                    aria-label="Link"
                    className="h-full min-w-0 flex-1 bg-transparent outline-none"
                  />
                </Frame>
                <div className="flex flex-col gap-4">
                  <Button onClick={copy}>{copied ? 'Copied' : 'Copy link'}</Button>
                  <Button variant="secondary" busy={busy} onClick={() => run(null)}>
                    Stop sharing
                  </Button>
                </div>
              </>
            ) : (
              <Button busy={busy} onClick={() => run(crypto.randomUUID())}>
                Create link
              </Button>
            )}
            {error && <p className="type-caption text-error">{error}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
