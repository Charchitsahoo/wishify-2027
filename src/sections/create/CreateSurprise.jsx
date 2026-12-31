import { useRef, useState } from 'react'
import { RevealGroup, RevealItem } from '../../components/ui/Reveal'
import { Section } from '../../components/ui/Section'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { create } from '../../content/site'
import { DEFAULT_COUNTRY } from '../../lib/countries'
import { AddressedEnvelope } from './AddressedEnvelope'
import { InvitationForm } from './InvitationForm'
import { useSealing } from './useSealing'

/**
 * Where a visitor personalises their invitation. `onReveal(guest, point)` is called once
 * the envelope is sealed. `guest` is { name, country: { code, name, flag } } and `point`
 * is the middle of the seal on screen, or null when motion is reduced.
 */
export function CreateSurprise({ onReveal }) {
  const [name, setName] = useState('')
  const [country, setCountry] = useState(DEFAULT_COUNTRY)
  const sceneRef = useRef(null)
  const { sealing, seal } = useSealing(sceneRef, onReveal)

  return (
    <Section
      id="create"
      focusable
      padding="py-14 md:py-20"
      className="flex min-h-[calc(100svh-var(--spacing-header))] items-center overflow-x-clip"
    >
      <div
        ref={sceneRef}
        className="mx-auto grid max-w-md items-center gap-y-9 lg:max-w-none lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:gap-x-20 lg:gap-y-10 xl:gap-x-28"
      >
        <SectionHeading
          sectionId="create"
          title={create.title}
          intro={create.intro}
          titleClassName="text-caps uppercase"
          className="max-lg:items-center max-lg:text-center lg:self-end"
        />

        <RevealGroup className="mx-auto w-full max-w-76 perspective-distant sm:max-w-md lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-160">
          <RevealItem className="relative">
            <div
              data-seal="glow"
              aria-hidden="true"
              className="absolute -inset-1/4 bg-[radial-gradient(closest-side,rgb(232_200_120/0.2),rgb(106_85_186/0.14)_50%,transparent)] opacity-75"
            />
            <div className="motion-safe:animate-float">
              <div data-seal="lift" className="perspective-distant">
                <AddressedEnvelope name={name} country={country} />
              </div>
            </div>
          </RevealItem>
        </RevealGroup>

        <div data-seal="form" inert={sealing} className="lg:self-start">
          <InvitationForm
            name={name}
            country={country}
            onNameChange={setName}
            onCountryChange={setCountry}
            onSubmit={seal}
          />
        </div>
      </div>
    </Section>
  )
}
