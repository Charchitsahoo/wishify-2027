import { MotionConfig } from 'framer-motion'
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
import { Hero } from './sections/hero/Hero'
import { Midnight } from './sections/Midnight'

export default function App() {
  const motionOk = useMediaQuery(MOTION_OK)
  const atStart = useAtStart()
  const [snowEnabled, toggleSnow] = useStoredFlag('midnight-2027:snow', true)

  return (
    <MotionConfig reducedMotion="user">
      <SkipLink />
      <ParticleField />
      {motionOk && <Snowfall visible={snowEnabled && atStart} />}
      <Header
        actions={motionOk && <SnowToggle enabled={snowEnabled} onToggle={toggleSnow} />}
      />
      <main id="main" tabIndex={-1} className="relative outline-none">
        <Hero />
        <Before />
        <Midnight />
        <After />
      </main>
      <Footer />
    </MotionConfig>
  )
}
