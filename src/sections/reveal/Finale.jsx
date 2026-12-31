import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { FireworkIcon } from '../../components/ui/FireworkIcon'
import { HeartIcon } from '../../components/ui/HeartIcon'
import { RevealGroup, RevealItem } from '../../components/ui/Reveal'
import { SparkleIcon } from '../../components/ui/SparkleIcon'
import { Stamp } from '../../components/ui/Stamp'
import { greetingFor } from '../../content/greetings'
import { celebration, create } from '../../content/site'

/**
 * The visitor's country, a greeting written for it, and what to do next.
 * Phase 6: pass `onShare(guest)`. Until then the button says that sharing is on its way.
 */
export function Finale({ guest, onCelebrate, onShare, onRestart }) {
  const [status, setStatus] = useState('')

  function handleCelebrate(event) {
    setStatus(celebration.againStatus(guest.name))
    onCelebrate(event.currentTarget)
  }

  function handleShare() {
    if (onShare) onShare(guest)
    else setStatus(celebration.shareStatus)
  }

  return (
    <section data-cue="finale" className="grid min-h-svh grid-cols-[minmax(0,1fr)] place-items-center px-gutter py-12 text-center">
      <RevealGroup className="flex w-full max-w-page flex-col items-center">
        <RevealItem>
          <Stamp
            country={guest.country}
            caption={create.envelope.stamp}
            className="rotate-3 [--perf:clamp(0.7rem,2.1svh,1.25rem)]"
          />
        </RevealItem>
        <RevealItem as="h3" className="mt-7 max-w-full text-caps text-balance text-gold-200 uppercase">
          {guest.country.name}
        </RevealItem>
        <RevealItem as="p" className="mt-5 max-w-2xl text-statement text-balance">
          {greetingFor(guest.country)}
        </RevealItem>
        <RevealItem className="mt-9 flex w-full max-w-sm flex-col justify-center gap-4 lg:max-w-none lg:flex-row">
          <Button size="xl" icon={FireworkIcon} onClick={handleCelebrate}>
            {celebration.again}
          </Button>
          <Button size="xl" variant="outline" icon={HeartIcon} onClick={handleShare}>
            {celebration.share}
          </Button>
          <Button size="xl" variant="outline" icon={SparkleIcon} onClick={onRestart}>
            {celebration.another}
          </Button>
        </RevealItem>
        <p role="status" dir="auto" className="mt-6 min-h-7 max-w-full text-lead wrap-anywhere text-gold-200">
          {status}
        </p>
      </RevealGroup>
    </section>
  )
}
