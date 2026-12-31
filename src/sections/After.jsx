import { ArrowUp } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Section } from '../components/ui/Section'
import { SectionHeading } from '../components/ui/SectionHeading'
import { after } from '../content/site'

export function After() {
  return (
    <Section id="after">
      <div className="relative overflow-hidden rounded-panel border border-gold-300/15 bg-night-900 px-gutter py-16 shadow-panel md:py-28 lg:px-20">
        <div
          aria-hidden="true"
          className="absolute -right-1/4 -bottom-2/3 aspect-square w-4/5 bg-[radial-gradient(closest-side,var(--color-violet-500),transparent)] opacity-35"
        />
        <div className="relative max-w-3xl">
          <SectionHeading
            sectionId="after"
            time={after.time}
            title={after.title}
            intro={after.intro}
          />
          <Button
            href={`#${after.action.target}`}
            variant="outline"
            icon={ArrowUp}
            className="mt-10"
          >
            {after.action.label}
          </Button>
        </div>
      </div>
    </Section>
  )
}
