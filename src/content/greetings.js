/* Country names that need "the" in the middle of a sentence. */
const WITH_THE = new Set(
  'AX BS IO VG BQ KY CF CC KM CK CD DO FK FO TF GM IM MV MH NL MP PH PN CG SB TC UM VI AE GB US'.split(' '),
)

/** The country as it reads in a sentence: { article: 'the ', name: 'Netherlands' }. */
export const inSentence = ({ code, name }) => ({ article: WITH_THE.has(code) ? 'the ' : '', name })

const FIRST_TO_MIDNIGHT = (place) =>
  `You are among the first in the world to meet 2027. Happy New Year to you in ${place}!`

/* Written for one country. The others share the list below. */
const BY_COUNTRY = {
  IN: (place) => `Sending happiness, love and beautiful wishes to you in ${place}!`,
  JP: (place) => `Sending warm wishes and endless happiness all the way to ${place}!`,
  AU: (place) => `Cheers to new beginnings and wonderful memories in ${place}!`,
  // Their clocks reach midnight before almost everyone else's.
  KI: FIRST_TO_MIDNIGHT,
  NZ: FIRST_TO_MIDNIGHT,
  TO: FIRST_TO_MIDNIGHT,
  WS: FIRST_TO_MIDNIGHT,
}

const SHARED = [
  (place) => `Here is to bright mornings and big dreams in ${place}!`,
  (place) => `A whole sky of good wishes is on its way to you in ${place}!`,
  (place) => `Wishing you laughter, good health and happy surprises in ${place}!`,
  (place) => `May every day of 2027 give you a reason to smile in ${place}!`,
  (place) => `From our midnight to yours, all the very best to you in ${place}!`,
  (place) => `May 2027 bring kind people and joyful days to you in ${place}!`,
  (place) => `Sending a little extra sparkle to you in ${place}!`,
  (place) => `May your brightest year so far begin right there in ${place}!`,
]

/** A greeting that mentions the country. The same country always gets the same one. */
export function greetingFor(country) {
  const { article, name } = inSentence(country)
  const [first, second] = [...country.code].map((letter) => letter.charCodeAt(0))
  const write = BY_COUNTRY[country.code] ?? SHARED[(first * 7 + second) % SHARED.length]
  return write(article + name)
}
