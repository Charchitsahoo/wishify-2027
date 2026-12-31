import { COUNTRIES } from '../data/countries'

/* Each flag stays a small file of its own, so a browser only downloads the ones it shows. */
const FLAG_URLS = import.meta.glob('/node_modules/country-flag-icons/3x2/[A-Z][A-Z].svg', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
})

const flagUrl = (code) => FLAG_URLS[`/node_modules/country-flag-icons/3x2/${code}.svg`]

/** Evens out spelling, so "cote" finds "Côte d'Ivoire" and "st lucia" finds "Saint Lucia". */
const simplify = (text) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\bst\b/g, 'saint')
    .trim()

/** All countries as { code, name, flag }, ready to display. `flag` is an image address. */
export const countries = COUNTRIES.map(({ code, name }) => ({ code, name, flag: flagUrl(code) }))

const byCode = new Map(countries.map((country) => [country.code, country]))

const searchable = COUNTRIES.map(({ code, name, aliases = [] }) => ({
  country: byCode.get(code),
  code: code.toLowerCase(),
  name: simplify(name),
  aliases: aliases.map(simplify),
}))

export const DEFAULT_COUNTRY = byCode.get('IN')

export const findCountry = (code) => byCode.get(code)

/** Lower is a better match. Infinity means no match. */
function rank({ code, name, aliases }, query) {
  if (name.startsWith(query)) return 0
  if (aliases.some((alias) => alias.startsWith(query))) return 1
  if (code === query) return 1
  if (name.includes(` ${query}`)) return 2
  if (name.includes(query)) return 3
  return Infinity
}

/** Countries matching a name, a common alternative name or an ISO code, best matches first. */
export function searchCountries(text) {
  const query = simplify(text)
  if (!query) return countries

  return searchable
    .map((entry) => ({ country: entry.country, score: rank(entry, query) }))
    .filter(({ score }) => score < Infinity)
    .sort((a, b) => a.score - b.score)
    .map(({ country }) => country)
}
