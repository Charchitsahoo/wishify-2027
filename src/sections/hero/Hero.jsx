import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Container } from '../../components/ui/Container'
import { hero, site } from '../../content/site'
import { riseIn, staggerChildren } from '../../lib/motion'
import { MidnightDial } from './MidnightDial'

export function Hero() {
  const { title, intro, primaryAction, secondaryAction, dialLabel } = hero

  return (
    <section
      id={site.topId}
      aria-labelledby="hero-title"
      className="relative flex min-h-svh flex-col overflow-hidden pt-header"
    >
      <Container>
        <motion.div
          variants={staggerChildren}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center pt-[clamp(2rem,5svh,4.5rem)] text-center"
        >
          <motion.h1 id="hero-title" variants={riseIn} className="text-display">
            {title}
          </motion.h1>
          <motion.p variants={riseIn} className="mt-5 max-w-prose text-lead text-balance text-mist">
            {intro}
          </motion.p>
          <motion.div variants={riseIn} className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href={`#${primaryAction.target}`} icon={ArrowDown}>
              {primaryAction.label}
            </Button>
            <Button href={`#${secondaryAction.target}`} variant="outline">
              {secondaryAction.label}
            </Button>
          </motion.div>
        </motion.div>
      </Container>

      {/* The dial rises like a horizon. Everything below the fold is cropped by the section. */}
      <div className="relative mt-[clamp(2.5rem,6svh,4.5rem)] min-h-88 flex-1">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 h-[45rem] w-[110vw] -translate-x-1/2 bg-[radial-gradient(closest-side,var(--color-violet-700),transparent)] opacity-55"
        />
        <MidnightDial
          label={dialLabel}
          className="absolute top-0 left-1/2 w-[clamp(46rem,120vw,150rem)] max-w-none -translate-x-1/2"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-night-950 to-transparent"
        />
      </div>
    </section>
  )
}
