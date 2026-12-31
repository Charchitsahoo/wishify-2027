import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Atmosphere } from '../../components/effects/Atmosphere'
import { CelebrationSky } from '../../components/effects/CelebrationSky'
import { celebration, controls } from '../../content/site'
import { useSoundscape } from '../../hooks/useSoundscape'
import { useStoredFlag } from '../../hooks/useStoredFlag'
import { cn } from '../../lib/cn'
import { EASE_CINEMATIC, MOTION_OK } from '../../lib/motion'
import { GreetingCard } from './card/GreetingCard'
import { CelebrationControls } from './CelebrationControls'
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
 */
export function RevealStage({ guest, onRestart }) {
  const [open, setOpen] = useState(false)
  const [visuals, toggleVisuals] = useStoredFlag('midnight-2027:visual-effects', true)
  const soundscape = useSoundscape()
  const stageRef = useRef(null)
  const scrollerRef = useRef(null)
  const headingRef = useRef(null)
  const letterRef = useRef(null)
  const cardRef = useRef(null)
  const sky = useRef(null)
  const { skip, celebrate, tap } = useCelebration({
    stageRef,
    scrollerRef,
    sky,
    sound: soundscape.sound,
    open,
    onOpen: () => setOpen(true),
  })

  useEffect(() => {
    sky.current.fireworks.setEnabled(visuals)
    sky.current.confetti.setEnabled(visuals)
  }, [visuals])

  // Focus waits on the stage during the overture, then moves to the greeting to have it read out.
  useEffect(() => {
    const target = open ? headingRef.current : stageRef.current
    target.focus({ preventScroll: true })
  }, [open])

  /** Scrolls to a part of the page and moves focus there. */
  function goTo(section, focusTarget = section) {
    const behavior = window.matchMedia(MOTION_OK).matches ? 'smooth' : 'instant'
    section.scrollIntoView({ behavior, block: 'start' })
    focusTarget.focus({ preventScroll: true })
  }

  const { music, effects, waiting } = soundscape
  let soundOffer = null
  if (waiting) soundOffer = controls.resume
  else if (!music && !effects) soundOffer = controls.withSound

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
      {visuals && <Atmosphere />}
      <CelebrationSky skyRef={sky} sound={soundscape.sound} />

      <div
        ref={scrollerRef}
        data-cue="page"
        inert={!open}
        onClick={tap}
        className={cn(
          'invisible absolute inset-0 overflow-x-clip overscroll-contain [scrollbar-color:var(--color-gold-500)_transparent] [scrollbar-gutter:stable_both-edges] [scrollbar-width:thin]',
          open ? 'overflow-y-auto' : 'overflow-y-hidden',
        )}
      >
        <Greeting
          guest={guest}
          headingRef={headingRef}
          onCelebrate={celebrate}
          onOpenLetter={() => goTo(letterRef.current)}
        />
        <Letter letterRef={letterRef} name={guest.name} />
        <Finale
          guest={guest}
          onCelebrate={celebrate}
          onShare={() => goTo(cardRef.current)}
          onRestart={onRestart}
        />
        <GreetingCard
          sectionRef={cardRef}
          guest={guest}
          onCelebrate={celebrate}
          onBack={() => goTo(scrollerRef.current.firstElementChild, headingRef.current)}
          onRestart={onRestart}
        />
      </div>

      {!open && (
        <Overture
          guest={guest}
          soundOffer={soundOffer}
          onPlaySound={waiting ? soundscape.resume : soundscape.toggleAll}
          onSkip={skip}
        />
      )}

      <div
        data-cue="flash"
        aria-hidden="true"
        hidden={!visuals}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(250_240_212/0.85),rgb(232_200_120/0.4)_38%,transparent_80%)] opacity-0"
      />

      <CelebrationControls
        soundscape={soundscape}
        visuals={visuals}
        onToggleVisuals={toggleVisuals}
      />
    </motion.section>
  )
}
