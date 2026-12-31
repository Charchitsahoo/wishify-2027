import { useId, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { CountrySelect } from '../../components/ui/CountrySelect'
import { RevealGroup, RevealItem } from '../../components/ui/Reveal'
import { SparkleIcon } from '../../components/ui/SparkleIcon'
import { TextField } from '../../components/ui/TextField'
import { create } from '../../content/site'
import { findCountry } from '../../lib/countries'
import { cleanName, hasName, NAME_MAX_LENGTH } from '../../lib/guestName'

/**
 * Name and country fields. The parent holds the values, so the envelope can show them
 * as they change. `onSubmit` is only called with a complete guest: { name, country }.
 */
export function InvitationForm({ name, country, onNameChange, onCountryChange, onSubmit }) {
  const [showErrors, setShowErrors] = useState(false)
  const nameRef = useRef(null)
  const id = useId()

  const nameIsMissing = !hasName(name)
  const isReady = !nameIsMissing && Boolean(findCountry(country?.code))

  function handleNameBlur() {
    onNameChange(cleanName(name))
    setShowErrors(true)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const guest = { name: cleanName(name), country: findCountry(country?.code) }
    onNameChange(guest.name)

    if (!isReady) {
      setShowErrors(true)
      nameRef.current.focus()
      return
    }
    onSubmit(guest)
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <RevealGroup>
        <RevealItem>
          <TextField
            ref={nameRef}
            id={`${id}-name`}
            name="name"
            label={create.name.label}
            placeholder={create.name.placeholder}
            value={name}
            onChange={(event) => onNameChange(event.target.value.trimStart())}
            onBlur={handleNameBlur}
            error={showErrors && nameIsMissing ? create.name.missing : ''}
            hint={name.length >= NAME_MAX_LENGTH ? create.name.limit : ''}
            maxLength={NAME_MAX_LENGTH}
            required
            dir="auto"
            autoComplete="name"
            autoCapitalize="words"
            spellCheck="false"
            enterKeyHint="done"
          />
        </RevealItem>
        <RevealItem className="relative z-10 mt-2">
          <CountrySelect
            id={`${id}-country`}
            text={create.country}
            value={country}
            onChange={onCountryChange}
          />
        </RevealItem>
        <RevealItem className="mt-9">
          <div className="relative">
            {/* The glow breathes by opacity alone, which costs nothing to animate. */}
            <span
              aria-hidden="true"
              className={`absolute inset-0 rounded-full shadow-gold-strong transition-opacity duration-700 ${isReady ? 'opacity-100 motion-safe:animate-breathe' : 'opacity-0'}`}
            />
            <Button
              type="submit"
              size="xl"
              variant={isReady ? 'solid' : 'locked'}
              icon={SparkleIcon}
              aria-disabled={!isReady}
              className="w-full tracking-wide uppercase"
            >
              {create.action}
            </Button>
          </div>
        </RevealItem>
      </RevealGroup>
    </form>
  )
}
