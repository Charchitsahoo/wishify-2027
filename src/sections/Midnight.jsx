import { RevealGroup, RevealItem } from '../components/ui/Reveal'
import { Section } from '../components/ui/Section'
import { SectionHeading } from '../components/ui/SectionHeading'
import { midnight } from '../content/site'

/** Numbers swell towards one. `progress` runs from 0 (ten) to 1 (one). */
function numeralStyle(progress) {
  return {
    fontSize: `calc(clamp(1.125rem, 2vw, 2rem) + ${progress.toFixed(3)} * clamp(3.5rem, 11vw, 11rem))`,
    opacity: 0.4 + progress * 0.6,
  }
}

export function Midnight() {
  const { time, title, count, countLabel, intro } = midnight
  const lastIndex = count.length - 1

  return (
    <Section id="midnight" className="overflow-hidden">
      <SectionHeading
        sectionId="midnight"
        time={time}
        title={title}
        align="center"
        className="mx-auto max-w-4xl"
      />

      <RevealGroup
        role="img"
        aria-label={countLabel}
        className="mt-16 flex items-baseline justify-between font-display leading-none md:mt-24"
      >
        {count.map((number, index) => (
          <RevealItem as="span" key={number}>
            <span className="block text-champagne" style={numeralStyle(index / lastIndex)}>
              {number}
            </span>
          </RevealItem>
        ))}
      </RevealGroup>

      <div className="mt-10 rule-gold" />
      <p className="mt-8 text-center text-lead text-mist">{intro}</p>
    </Section>
  )
}
