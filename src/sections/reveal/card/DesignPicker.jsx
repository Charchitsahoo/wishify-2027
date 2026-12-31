import { card } from '../../../content/site'
import { DESIGNS } from '../../../lib/card/designs'
import { CardCanvas } from './CardCanvas'

/** Choice of card designs, each shown as a small version of the visitor's own card. */
export function DesignPicker({ guest, assets, value, disabled, onChange }) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="text-lead text-ivory">{card.designLabel}</legend>
      <div className="mt-3 grid grid-cols-3 gap-3 sm:gap-5">
        {Object.keys(DESIGNS).map((design) => (
          <label key={design} className="group cursor-pointer text-center">
            <input
              type="radio"
              name="card-design"
              value={design}
              checked={design === value}
              onChange={() => onChange(design)}
              className="peer sr-only"
            />
            <span className="block overflow-hidden rounded-lg border-2 border-transparent opacity-70 outline-offset-4 transition duration-300 ease-cinematic group-hover:opacity-100 peer-checked:border-gold-300 peer-checked:opacity-100 peer-checked:shadow-gold peer-focus-visible:outline-2 peer-focus-visible:outline-gold-300 motion-safe:group-hover:-translate-y-1">
              {assets ? (
                <CardCanvas design={design} guest={guest} assets={assets} width={150} aria-hidden="true" />
              ) : (
                <span className="block aspect-4/5 bg-night-800" />
              )}
            </span>
            <span className="mt-2.5 block leading-snug text-mist transition-colors duration-300 peer-checked:text-gold-200">
              {card.designs[design]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
