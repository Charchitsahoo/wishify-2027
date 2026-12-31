import { RevealGroup, RevealItem } from '../../components/ui/Reveal'
import { Section } from '../../components/ui/Section'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { create } from '../../content/site'
import { SealedEnvelope } from './SealedEnvelope'

/**
 * Where a visitor personalises their surprise.
 *
 * Phase 3: pass the form as children, <CreateSurprise><SurpriseForm /></CreateSurprise>.
 * It replaces the "opens soon" line. Following a link to #create already moves
 * keyboard focus to this section, so the next Tab lands on the first field.
 */
export function CreateSurprise({ children }) {
  return (
    <Section id="create" focusable containerClassName="flex flex-col items-center">
      <SealedEnvelope className="w-[min(72vw,22.5rem)]" />
      <SectionHeading
        sectionId="create"
        title={create.title}
        intro={create.intro}
        align="center"
        className="mt-12 md:mt-14"
      />
      <div className="mt-8 w-full max-w-prose">
        {children ?? (
          <RevealGroup>
            <RevealItem as="p" className="text-center text-lead text-gold-300">
              {create.status}
            </RevealItem>
          </RevealGroup>
        )}
      </div>
    </Section>
  )
}
