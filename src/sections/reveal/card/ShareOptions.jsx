import { Copy, Download, Link, LoaderCircle, MessageCircle, Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { card, site } from '../../../content/site'
import { cn } from '../../../lib/cn'
import {
  canShareFile,
  copyText,
  isInAppBrowser,
  saveFile,
  whatsappLink,
  wishesText,
  wishesWithLink,
} from '../../../lib/share'

/** Shortest time the loading state shows, so it reads as progress and not as a flicker. */
const MIN_WAIT = 450

const pause = (time) => new Promise((done) => setTimeout(done, time))

const Spinner = ({ className }) => (
  <LoaderCircle aria-hidden="true" className={cn('motion-safe:animate-spin', className)} />
)

const TILE =
  'group flex min-h-24 flex-col items-center justify-center gap-2.5 rounded-2xl border border-gold-300/25 bg-night-900/80 px-3 py-4 text-center leading-snug text-ivory ' +
  'transition duration-300 ease-cinematic hover:border-gold-300/80 hover:shadow-gold motion-safe:hover:-translate-y-1 ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50'

const tileIcon = 'size-6 text-gold-300 transition-transform duration-300 motion-safe:group-hover:scale-110'

/** Download, share and copy. Only one job runs at a time, and each ends with a notice. */
export function ShareOptions({ guest, ready, getFile, busy, onBusy, notify }) {
  const [canShare] = useState(() => Boolean(navigator.share))
  const waiting = !ready || Boolean(busy)
  // Set at once, unlike state, so even two clicks in the same instant start one job.
  const lockRef = useRef(false)

  async function run(job, action) {
    if (waiting || lockRef.current) return
    lockRef.current = true
    onBusy(job)
    try {
      await action()
    } finally {
      lockRef.current = false
      onBusy(null)
    }
  }

  const download = () =>
    run('download', async () => {
      try {
        const [file] = await Promise.all([getFile(), pause(MIN_WAIT)])
        saveFile(file)
        notify(isInAppBrowser() ? card.downloadedInApp : card.downloaded)
      } catch {
        notify(card.downloadFailed, { failed: true })
      }
    })

  const share = () =>
    run('share', async () => {
      try {
        const file = await getFile()
        if (canShare && canShareFile(file)) {
          await navigator.share({ files: [file], title: card.greeting, text: wishesWithLink(guest) })
          notify(card.shared)
        } else if (canShare) {
          await navigator.share({ title: card.greeting, text: wishesText(guest), url: site.url })
          notify(card.sharedWithoutImage)
        } else {
          notify(card.shareUnsupported, { failed: true })
        }
      } catch (error) {
        // Closing the share menu is a choice, not a failure.
        if (error.name !== 'AbortError') notify(card.shareFailed, { failed: true })
      }
    })

  async function copy(text, message) {
    try {
      await copyText(text)
      notify(message)
    } catch {
      notify(card.copyFailed, { failed: true })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Button
        size="xl"
        icon={busy === 'download' ? Spinner : Download}
        disabled={waiting}
        aria-busy={busy === 'download'}
        onClick={download}
        className="w-full px-4! uppercase max-sm:text-base! max-[22rem]:gap-2! max-[22rem]:text-sm!"
      >
        {busy === 'download' ? card.preparing : card.download}
      </Button>
      <Button
        size="xl"
        variant="outline"
        icon={busy === 'share' ? Spinner : Share2}
        disabled={waiting}
        onClick={share}
        className="w-full"
      >
        {card.share}
      </Button>
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <a href={whatsappLink(guest)} target="_blank" rel="noopener noreferrer" className={TILE}>
          <MessageCircle aria-hidden="true" className={tileIcon} strokeWidth={1.6} />
          {card.whatsapp}
        </a>
        <button type="button" className={TILE} onClick={() => copy(wishesText(guest), card.wishesCopied)}>
          <Copy aria-hidden="true" className={tileIcon} strokeWidth={1.6} />
          {card.copyWishes}
        </button>
        <button type="button" className={TILE} onClick={() => copy(site.url, card.linkCopied)}>
          <Link aria-hidden="true" className={tileIcon} strokeWidth={1.6} />
          {card.copyLink}
        </button>
      </div>
    </div>
  )
}
