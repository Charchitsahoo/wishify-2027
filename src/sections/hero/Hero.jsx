import { motion } from 'framer-motion'
import { useRef } from 'react'
import { Button } from '../../components/ui/Button'
import { Container } from '../../components/ui/Container'
import { SparkleIcon } from '../../components/ui/SparkleIcon'
import { hero, site } from '../../content/site'
import { useFontsReady } from '../../hooks/useFontsReady'
import { riseIn, staggerChildren } from '../../lib/motion'
import { HeroTitle } from './HeroTitle'
import { MidnightDial } from './MidnightDial'
import { ScrollCue } from './ScrollCue'
import { useHeroParallax } from './useHeroParallax'

/** `onBegin` receives the click event of the main button. The link itself does the scrolling. */
export function Hero({ onBegin }) {
  const { titleLines, intro, action, note, scrollLabel, dialLabel } = hero
  const sectionRef = useRef(null)
  const ready = useFontsReady()

  useHeroParallax(sectionRef)

  return (
    <section
      ref={sectionRef}
      id={site.topId}
      aria-labelledby="hero-title"
      className="relative flex min-h-svh flex-col overflow-hidden pt-header"
    >
      <Container className="relative z-10">
        <div data-hero="copy">
          <motion.div
            variants={staggerChildren}
            initial="hidden"
            animate={ready ? 'visible' : 'hidden'}
            className="flex flex-col items-center pt-[clamp(1.25rem,3.5svh,3.5rem)] text-center"
          >
            <HeroTitle id="hero-title" lines={titleLines} />
            <motion.p
              variants={riseIn}
              className="mt-[clamp(0.875rem,2svh,1.5rem)] max-w-88 text-lead text-balance text-mist md:max-w-none"
            >
              {intro}
            </motion.p>
            <motion.div variants={riseIn} className="mt-[clamp(1.5rem,3.4svh,2.5rem)]">
              <Button href={`#${action.target}`} size="xl" icon={SparkleIcon} onClick={onBegin}>
                {action.label}
              </Button>
            </motion.div>
            <motion.p variants={riseIn} className="mt-4 text-mist">
              {note}
            </motion.p>
          </motion.div>
        </div>
      </Container>

      <div className="relative mt-[clamp(1.5rem,3svh,3rem)] min-h-64 flex-1">
        {/* Fades the dial into the next section. A mask cuts at the edge of its box, so the box
            reaches up by --lift, which is always taller than the glow above the dial. */}
        <div className="absolute inset-x-0 -top-(--lift) bottom-0 [--lift:max(16rem,45svh)] [mask-image:linear-gradient(to_top,transparent,#000_clamp(2.5rem,7svh,6rem))]">
          <div data-hero="stage" className="absolute inset-0">
            {/* Sized by width and height, so 2027 stays in view on short screens. */}
            <div
              data-depth="10"
              className="@container absolute top-(--lift) left-1/2 w-[max(min(262vw,64rem),min(170vw,190svh))] -translate-x-1/2"
            >
              <MidnightDial ready={ready} label={dialLabel} />
            </div>
          </div>
        </div>
      </div>

      <div data-hero="cue" className="pointer-events-none absolute inset-x-0 bottom-5 z-10 md:bottom-8">
        <Container className="flex justify-end">
          <motion.div
            className="pointer-events-auto -mr-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ delay: 2.4, duration: 1 }}
          >
            <ScrollCue target={action.target} label={scrollLabel} />
          </motion.div>
        </Container>
      </div>
    </section>
  )
}
