import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Fireworks } from '../../components/effects/Fireworks'
import { celebration } from '../../content/site'
import { cn } from '../../lib/cn'
import { EASE_CINEMATIC, MOTION_OK } from '../../lib/motion'
import { Finale } from './Finale'
import { Greeting } from './Greeting'
import { Letter } from './Letter'
import { Overture } from './Overture'
import { useCelebration } from './useCelebration'

/**
 * The New Year surprise, full screen over the hidden landing page. It opens like a
 * film: the overture plays, then the greeting arrives and the page below it can be scrolled.
 *
 * `guest` is { name, country: { code, name, flag } }. `onRestart` returns to an empty form.
 * Phase 6: pass `onShare(guest)` to make "Share My Wishes" work.
 */
export function RevealStage({ guest, onRestart, onShare }) {
  const [open, setOpen] = useState(false)
  const stageRef = useRef(null)
  const scrollerRef = useRef(null)
  const headingRef = useRef(null)
  const letterRef = useRef(null)
  const fireworks = useRef(null)
  const { skip, celebrate } = useCelebration({
    stageRef,
    scrollerRef,
    fireworks,
    open,
    onOpen: () => setOpen(true),
  })

  // Focus waits on the stage during the overture, then moves to the greeting to have it read out.
  useEffect(() => {
    const target = open ? headingRef.current : stageRef.current
    target.focus({ preventScroll: true })
  }, [open])

  function openLetter() {
    const behavior = window.matchMedia(MOTION_OK).matches ? 'smooth' : 'instant'
    letterRef.current.scrollIntoView({ behavior, block: 'start' })
    letterRef.current.focus({ preventScroll: true })
  }

  return (
    <motion.section
      ref={stageRef}
      tabIndex={-1}
      aria-label={celebration.regionLabel}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.9, delay: 0.25, ease: EASE_CINEMATIC } }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="fixed inset-0 z-20 overflow-hidden outline-none"
    >
      <div
        data-cue="dim"
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,rgb(17_24_43/0.5),var(--color-night-950)_75%)]"
      />
      <div aria-hidden="true" data-depth="-18" className="pointer-events-none absolute inset-0">
        <div
          data-cue="light"
          className="absolute top-1/2 left-1/2 size-[min(110vmax,90rem)] -translate-1/2 will-change-[transform,opacity] bg-[radial-gradient(closest-side,rgb(232_200_120/0.17),rgb(106_85_186/0.2)_42%,transparent)] opacity-0"
        />
      </div>
      <Fireworks controlsRef={fireworks} />

      <div
        ref={scrollerRef}
        data-cue="page"
        inert={!open}
        className={cn(
          'invisible absolute inset-0 overflow-x-clip overscroll-contain [scrollbar-color:var(--color-gold-500)_transparent] [scrollbar-gutter:stable_both-edges] [scrollbar-width:thin]',
          open ? 'overflow-y-auto' : 'overflow-y-hidden',
        )}
      >
        <Greeting guest={guest} headingRef={headingRef} onOpenLetter={openLetter} />
        <Letter letterRef={letterRef} name={guest.name} />
        <Finale guest={guest} onCelebrate={celebrate} onShare={onShare} onRestart={onRestart} />
      </div>

      {!open && <Overture guest={guest} onSkip={skip} />}

      <div
        data-cue="flash"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(250_240_212/0.85),rgb(232_200_120/0.4)_38%,transparent_80%)] opacity-0"
      />
    </motion.section>
  )
}
