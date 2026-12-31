import { AnimatePresence, motion, useInView } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { FireworkIcon } from '../../../components/ui/FireworkIcon'
import { Notice } from '../../../components/ui/Notice'
import { SparkleIcon } from '../../../components/ui/SparkleIcon'
import { card, celebration } from '../../../content/site'
import { useNotice } from '../../../hooks/useNotice'
import { describeCard, loadCardAssets } from '../../../lib/card/card'
import { DESIGNS } from '../../../lib/card/designs'
import { EASE_CINEMATIC } from '../../../lib/motion'
import { CardCanvas } from './CardCanvas'
import { DesignPicker } from './DesignPicker'
import { ShareOptions } from './ShareOptions'
import { useCardFile } from './useCardFile'

/** Widest the preview gets, in CSS pixels. */
const PREVIEW_WIDTH = 480

/**
 * The greeting card: a live preview, three designs, and ways to save and send it. Nothing is
 * loaded or drawn until the visitor scrolls near it, so the celebration stays smooth.
 */
export function GreetingCard({ sectionRef, guest, onCelebrate, onBack, onRestart }) {
  const [design, setDesign] = useState(Object.keys(DESIGNS)[0])
  const [assets, setAssets] = useState(null)
  const [busy, setBusy] = useState(null)
  const [notice, notify] = useNotice()
  const contentRef = useRef(null)
  const isNear = useInView(contentRef, { once: true, margin: '60% 0px' })
  const getFile = useCardFile({ design, guest, assets })

  useEffect(() => {
    if (!isNear) return undefined
    let current = true
    loadCardAssets(guest).then((loaded) => current && setAssets(loaded))
    return () => {
      current = false
    }
  }, [isNear, guest])

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby="card-title"
      className="overflow-x-clip px-gutter pt-20 pb-28 outline-none"
    >
      <div ref={contentRef} className="mx-auto max-w-page">
        <header className="mx-auto max-w-2xl text-center">
          <h3 id="card-title" className="text-title">
            {card.title}
          </h3>
          <p className="mt-4 text-lead text-mist">{card.intro}</p>
        </header>

        <div className="mx-auto mt-12 grid max-w-md grid-cols-[minmax(0,1fr)] items-center gap-12 lg:max-w-none lg:grid-cols-2 lg:gap-16 xl:gap-24">
          <figure
            className="group relative mx-auto aspect-4/5 w-[min(100%,30rem,72svh)] perspective-distant max-lg:w-[min(100%,26rem)] lg:justify-self-end"
          >
            <span
              aria-hidden="true"
              className="absolute -inset-1/5 bg-[radial-gradient(closest-side,rgb(232_200_120/0.2),rgb(106_85_186/0.14)_55%,transparent)]"
            />
            {!assets && (
              <span aria-hidden="true" className="absolute inset-0 rounded-xl bg-night-800/60 motion-safe:animate-breathe" />
            )}
            <AnimatePresence initial={false}>
              {assets && (
                <motion.div
                  key={design}
                  initial={{ opacity: 0, rotateY: -38, scale: 0.94 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={{ opacity: 0, rotateY: 30, scale: 0.94, transition: { duration: 0.3 } }}
                  transition={{ duration: 0.7, ease: EASE_CINEMATIC }}
                  className="absolute inset-0"
                >
                  <div className="overflow-hidden rounded-xl shadow-panel transition-transform duration-700 ease-cinematic motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:rotate-[0.8deg]">
                    <CardCanvas
                      design={design}
                      guest={guest}
                      assets={assets}
                      width={PREVIEW_WIDTH}
                      role="img"
                      aria-label={`${card.designs[design]}. ${describeCard(guest)}`}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </figure>

          <div className="flex w-full max-w-md flex-col gap-9">
            <DesignPicker
              guest={guest}
              assets={assets}
              value={design}
              disabled={Boolean(busy)}
              onChange={setDesign}
            />
            <ShareOptions
              guest={guest}
              ready={Boolean(assets)}
              getFile={getFile}
              busy={busy}
              onBusy={setBusy}
              notify={notify}
            />
          </div>
        </div>

        <div className="mx-auto mt-20 flex max-w-sm flex-col justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap">
          <Button variant="outline" icon={ArrowUp} onClick={onBack}>
            {card.back}
          </Button>
          <Button variant="outline" icon={FireworkIcon} onClick={(event) => onCelebrate(event.currentTarget)}>
            {celebration.again}
          </Button>
          <Button variant="outline" icon={SparkleIcon} onClick={onRestart}>
            {celebration.another}
          </Button>
        </div>
      </div>
      <Notice notice={notice} />
    </section>
  )
}
