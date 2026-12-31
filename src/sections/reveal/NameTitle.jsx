import { useRef } from 'react'
import { useFitText } from '../../hooks/useFitText'
import { splitName } from '../../lib/guestName'

/** Room around each piece, so the gold fill is not cut off at tall accents or long tails. */
const PIECE = 'inline-block px-[0.06em] -mx-[0.06em] py-[0.18em] -my-[0.18em]'

function Pieces({ words, animated }) {
  return words.map((pieces, wordIndex) => (
    // Names never change while they are on screen, so positions are safe keys.
    <span key={wordIndex}>
      {wordIndex > 0 && ' '}
      <span
        data-word
        className="inline-block whitespace-nowrap in-data-break:max-w-full in-data-break:whitespace-normal in-data-break:wrap-anywhere"
      >
        {pieces.map((piece, index) => (
          <span
            key={index}
            data-letter={animated || undefined}
            className={animated ? `${PIECE} text-champagne` : PIECE}
          >
            {piece}
          </span>
        ))}
      </span>
    </span>
  ))
}

/** The visitor's name as large as the screen allows, in pieces the timeline can animate. */
export function NameTitle({ name }) {
  const ref = useRef(null)
  const words = splitName(name)
  useFitText(ref, { text: name, max: 208, maxHeight: 0.46 })

  return (
    <p
      ref={ref}
      dir="auto"
      className="relative w-full text-center font-display leading-[1.12] text-balance [font-variation-settings:'opsz'_30]"
    >
      <Pieces words={words} animated />
      <span data-cue="name-sheen" className="sheen absolute inset-0 text-ivory">
        <Pieces words={words} />
      </span>
    </p>
  )
}
