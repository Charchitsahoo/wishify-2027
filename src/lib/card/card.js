import { card } from '../../content/site'
import { CARD_HEIGHT, CARD_WIDTH, DESIGNS } from './designs'
import { createPen } from './pen'

/** Downloads are 1620 x 2025 pixels: sharp on any phone and quick to send. */
const EXPORT_SCALE = 1.5

const cardText = (guest) => ({
  brand: card.brand,
  heading: card.heading,
  year: card.year,
  dear: card.dear(guest.name),
  message: card.message,
  closing: card.closing,
})

/** Everything written on the card, for screen readers. */
export function describeCard(guest) {
  const { heading, year, dear, message, closing } = cardText(guest)
  return `${heading} ${year}. ${dear} ${message} ${closing} ${guest.country.name}.`
}

/** Flag files have no size of their own, which some browsers need before drawing them. */
async function loadFlag(address) {
  const response = await fetch(address)
  if (!response.ok) throw new Error(`Flag request failed with ${response.status}`)
  const markup = (await response.text()).replace('<svg ', '<svg width="768" height="512" ')
  const image = new Image()
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`
  await image.decode()
  return image
}

/**
 * Loads what a card needs before it can be drawn: the fonts, including the characters in
 * this name, and the flag. A card can still be drawn if either is unavailable.
 */
export async function loadCardAssets(guest) {
  const text = `${Object.values(cardText(guest)).join('')}${guest.country.name}`
  const [flag] = await Promise.all([
    loadFlag(guest.country.flag).catch(() => null),
    ...["400 30px 'Bodoni Moda Variable'", "400 30px 'Hanken Grotesk Variable'", "500 30px 'Hanken Grotesk Variable'", "600 30px 'Hanken Grotesk Variable'"].map(
      (font) => document.fonts.load(font, text).catch(() => {}),
    ),
  ])
  return { flag }
}

/** Draws a design onto a canvas, `scale` canvas pixels for each unit of the card. */
export function drawCard(canvas, { design, guest, assets, scale }) {
  canvas.width = Math.round(CARD_WIDTH * scale)
  canvas.height = Math.round(CARD_HEIGHT * scale)
  const context = canvas.getContext('2d')
  context.scale(scale, scale)
  context.textRendering = 'geometricPrecision'
  DESIGNS[design]({ context, pen: createPen(context), guest, flag: assets.flag, text: cardText(guest) })
}

/** "Zoë D'Arcy" becomes "MIDNIGHT-2027-Zoë-D-Arcy.png". Letters of every script are kept. */
export function cardFileName(name) {
  const safe = name
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
  return `MIDNIGHT-2027-${safe || 'Card'}.png`
}

/** Draws the card at full size and returns it as a PNG file. */
export async function createCardFile({ design, guest, assets }) {
  const canvas = document.createElement('canvas')
  drawCard(canvas, { design, guest, assets, scale: EXPORT_SCALE })
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  // Frees the memory straight away, which matters on phones.
  canvas.width = 0
  if (!blob) throw new Error('The browser could not create the image')
  return new File([blob], cardFileName(guest.name), { type: 'image/png' })
}
