import { MotionConfig } from 'framer-motion'
import { ParticleField } from './components/effects/ParticleField'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { SkipLink } from './components/layout/SkipLink'
import { After } from './sections/After'
import { Before } from './sections/Before'
import { Hero } from './sections/hero/Hero'
import { Midnight } from './sections/Midnight'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SkipLink />
      <ParticleField />
      <Header />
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
