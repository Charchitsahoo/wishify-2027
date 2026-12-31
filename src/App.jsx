import { MotionConfig } from 'framer-motion'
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
import { useStoredFlag } from './hooks/useStoredFlag'
import { MOTION_OK } from './lib/motion'
import { After } from './sections/After'
import { Before } from './sections/Before'
import { CreateSurprise } from './sections/create/CreateSurprise'
import { Hero } from './sections/hero/Hero'
import { Midnight } from './sections/Midnight'

export default function App() {
  const motionOk = useMediaQuery(MOTION_OK)
  const atStart = useAtStart()
  const [snowEnabled, toggleSnow] = useStoredFlag('midnight-2027:snow', true)
  const [burst, setBurst] = useState(null)

  /** Light spreads from the button while its link scrolls to the personalisation section. */
  function handleBegin({ currentTarget }) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect()
    setBurst({ x: left + width / 2, y: top + height / 2 })
  }

  return (
    <MotionConfig reducedMotion="user">
      <SkipLink />
      <AmbientLight />
      <ParticleField />
      {motionOk && <Snowfall visible={snowEnabled && atStart} />}
      <Header
        actions={motionOk && <SnowToggle enabled={snowEnabled} onToggle={toggleSnow} />}
      />
      <main id="main" tabIndex={-1} className="relative outline-none">
        <Hero onBegin={handleBegin} />
        <CreateSurprise />
        <Before />
        <Midnight />
        <After />
      </main>
      <Footer />
      <LightVeil burst={burst} />
    </MotionConfig>
  )
}
