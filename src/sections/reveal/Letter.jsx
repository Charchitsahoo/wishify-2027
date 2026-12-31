import { motion } from 'framer-motion'
import { HeartIcon } from '../../components/ui/HeartIcon'
import { RevealGroup, RevealItem } from '../../components/ui/Reveal'
import { celebration } from '../../content/site'
import { EASE_CINEMATIC, riseThrough } from '../../lib/motion'

const unfold = {
  hidden: { opacity: 0, y: 90, rotateX: -24 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 1.3, ease: EASE_CINEMATIC, delayChildren: 0.35, staggerChildren: 0.22 },
  },
}

/** The card from the envelope, then its last line set large against the night. */
export function Letter({ letterRef, name }) {
  return (
    <section ref={letterRef} data-cue="letter" tabIndex={-1} className="px-gutter pt-10 perspective-distant outline-none">
      <motion.article
        variants={unfold}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="mx-auto max-w-3xl origin-top rounded-2xl bg-linear-to-b from-ivory to-gold-100 p-3 text-night-900 shadow-panel sm:p-4"
      >
        <div className="flex flex-col gap-5 rounded-xl border border-gold-400/60 px-5 py-9 text-lg leading-relaxed sm:px-12 sm:py-14 sm:text-xl sm:leading-relaxed">
          <RevealItem as="h3" dir="auto" className="mb-2 text-title wrap-anywhere">
            {celebration.dear(name)}
          </RevealItem>
          {celebration.letter.map((paragraph) => (
            <RevealItem as="p" key={paragraph}>
              {paragraph}
            </RevealItem>
          ))}
        </div>
      </motion.article>

      <RevealGroup
        as="p"
        amount={0.6}
        className="mx-auto max-w-page py-[clamp(6rem,20svh,12rem)] text-center font-display text-display text-balance uppercase [font-variation-settings:'opsz'_30]"
      >
        {celebration.closing.split(' ').map((word) => (
          <span key={word}>
            <span className="inline-block overflow-clip align-top">
              <motion.span variants={riseThrough} className="text-champagne inline-block">
                {word}
              </motion.span>
            </span>{' '}
          </span>
        ))}
        <span className="inline-block overflow-clip align-top">
          <motion.span variants={riseThrough} className="inline-block text-gold-300">
            <HeartIcon className="inline-block size-[0.75em] align-[-0.08em]" />
          </motion.span>
        </span>
      </RevealGroup>
    </section>
  )
}
