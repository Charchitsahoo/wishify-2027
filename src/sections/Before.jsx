import { RevealGroup, RevealItem } from '../components/ui/Reveal'
import { Section } from '../components/ui/Section'
import { SectionHeading } from '../components/ui/SectionHeading'
import { before } from '../content/site'

export function Before() {
  return (
    <Section id="before" containerClassName="grid gap-14 lg:grid-cols-12 lg:gap-8">
      <SectionHeading
        sectionId="before"
        time={before.time}
        title={before.title}
        intro={before.intro}
        className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start"
      />

      <RevealGroup as="ul" className="lg:col-span-6 lg:col-start-7">
        {before.suggestions.map(({ title, detail }) => (
          <RevealItem
            as="li"
            key={title}
            className="border-t border-gold-300/20 py-9 last:border-b md:py-12"
          >
            <h3 className="text-statement text-gold-200">{title}</h3>
            <p className="mt-3 max-w-prose text-lead text-mist">{detail}</p>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  )
}
