import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { AmbientLight } from './components/effects/AmbientLight'
import { LightVeil } from './components/effects/LightVeil'
import { ParticleField } from './components/effects/ParticleField'
import { Snowfall } from './components/effects/Snowfall'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { SkipLink } from './components/layout/SkipLink'
import { SnowToggle } from './components/ui/SnowToggle'
import { useAtStart } from './hooks/useAtStart'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useScrollLock } from './hooks/useScrollLock'
import { useStoredFlag } from './hooks/useStoredFlag'
import { cn } from './lib/cn'
import { MOTION_OK } from './lib/motion'
import { After } from './sections/After'
import { Before } from './sections/Before'
import { CreateSurprise } from './sections/create/CreateSurprise'
import { Hero } from './sections/hero/Hero'
import { Midnight } from './sections/Midnight'
import { RevealStage } from './sections/reveal/RevealStage'

export default function App() {
  const motionOk = useMediaQuery(MOTION_OK)
  const atStart = useAtStart()
  const [snowEnabled, toggleSnow] = useStoredFlag('midnight-2027:snow', true)
  const [burst, setBurst] = useState(null)
  // { name, country: { code, name, flag } } once the invitation is sealed.
  const [guest, setGuest] = useState(null)
  const [revealed, setRevealed] = useState(false)
  // A new key gives the form a clean start for the next surprise.
  const [formKey, setFormKey] = useState(0)

  useScrollLock(revealed)

  /** Light spreads from the button while its link scrolls to the personalisation section. */
  function handleBegin({ currentTarget }) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect()
    setBurst({ x: left + width / 2, y: top + height / 2 })
  }

  function handleReveal(sealedGuest, point) {
    setGuest(sealedGuest)
    setRevealed(true)
    if (point) setBurst(point)
  }

  /** Back to an empty form, ready for someone else. */
  function handleRestart() {
    setRevealed(false)
    setFormKey((key) => key + 1)
    // Wait for the page to be visible again, as hidden elements cannot take focus.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const section = document.getElementById('create')
        section.scrollIntoView({ behavior: 'instant' })
        section.focus({ preventScroll: true })
      }),
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <AmbientLight />
      <ParticleField />
      {motionOk && <Snowfall visible={snowEnabled && atStart} />}

      {/* Hidden rather than removed during the reveal, so the page behind keeps its state. */}
      <div
        inert={revealed}
        className={cn(
          'transition-[opacity,visibility] duration-700',
          revealed && 'invisible opacity-0',
        )}
      >
        <SkipLink />
        <Header
          actions={motionOk && <SnowToggle enabled={snowEnabled} onToggle={toggleSnow} />}
        />
        <main id="main" tabIndex={-1} className="relative outline-none">
          <Hero onBegin={handleBegin} />
          <CreateSurprise key={formKey} onReveal={handleReveal} />
          <Before />
          <Midnight />
          <After />
        </main>
        <Footer />
      </div>

      <AnimatePresence>
        {revealed && <RevealStage key="reveal" guest={guest} onRestart={handleRestart} />}
      </AnimatePresence>
      <LightVeil burst={burst} />
    </MotionConfig>
  )
}
