/** Long enough for full names from any culture, short enough for the invitation. */
export const NAME_MAX_LENGTH = 50

/** Trims the ends and turns runs of whitespace into single spaces. Any script is welcome. */
export const cleanName = (text) => text.normalize('NFC').replace(/\s+/gu, ' ').trim()

/** False for text made only of spaces and invisible characters. */
export const hasName = (text) => /[^\p{C}\p{Z}\p{M}]/u.test(text)
