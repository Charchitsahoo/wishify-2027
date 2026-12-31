/** Long enough for full names from any culture, short enough for the invitation. */
export const NAME_MAX_LENGTH = 50

/** Trims the ends and turns runs of whitespace into single spaces. Any script is welcome. */
export const cleanName = (text) => text.normalize('NFC').replace(/\s+/gu, ' ').trim()

/** False for text made only of spaces and invisible characters. */
export const hasName = (text) => /[^\p{C}\p{Z}\p{M}]/u.test(text)

/* Scripts whose letters stand apart. Others, such as Arabic and Devanagari, join up. */
const SEPARATE_LETTERS =
  /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Common}\p{Script=Inherited}]+$/u

/**
 * Splits a name into words, and each word into the pieces that can be animated one by
 * one: letters where that is safe, otherwise the whole word, so joined scripts stay intact.
 */
export function splitName(name) {
  const segmenter = Intl.Segmenter && new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  return name.split(' ').map((word) =>
    segmenter && SEPARATE_LETTERS.test(word)
      ? Array.from(segmenter.segment(word), ({ segment }) => segment)
      : [word],
  )
}
