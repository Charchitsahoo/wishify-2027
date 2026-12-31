import { createRandom, engravedBurst, glowingBurst, graphicBurst, light } from './bursts'
import { CHAMPAGNE } from './pen'

/** Every design is drawn on this area, a 4:5 portrait that suits WhatsApp and social feeds. */
export const CARD_WIDTH = 1080
export const CARD_HEIGHT = 1350

const FULL_TURN = Math.PI * 2

function fill(context, colour) {
  context.fillStyle = colour
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
}

function stopsDown(context, stops) {
  const gradient = context.createLinearGradient(0, 0, 0, CARD_HEIGHT)
  stops.forEach((colour, index) => gradient.addColorStop(index / (stops.length - 1), colour))
  return gradient
}

/** The clock from the site's logo, one minute before midnight. */
function drawMark(context, x, y, radius, colour) {
  context.save()
  context.strokeStyle = colour
  context.lineCap = 'round'
  context.lineWidth = radius * 0.15
  context.beginPath()
  context.arc(x, y, radius, 0, FULL_TURN)
  context.moveTo(x, y)
  context.lineTo(x, y - radius * 0.5)
  context.moveTo(x, y)
  context.lineTo(x - radius * 0.1, y - radius * 0.74)
  context.stroke()
  context.restore()
}

/** Draws the flag 3:2 with a fine edge, so light flags stay visible. Skipped if it did not load. */
function drawFlag(context, flag, x, y, width, edge) {
  if (!flag) return 0
  const height = (width * 2) / 3
  context.save()
  context.beginPath()
  context.roundRect(x, y, width, height, width * 0.06)
  context.save()
  context.clip()
  context.drawImage(flag, x, y, width, height)
  context.restore()
  context.strokeStyle = edge
  context.lineWidth = 1.5
  context.stroke()
  context.restore()
  return width
}

/** Navy and champagne: golden fireworks over a glowing 2027. */
function midnightGold({ context, pen, guest, flag, text }) {
  const random = createRandom(2027)
  const middle = CARD_WIDTH / 2

  fill(context, stopsDown(context, ['#10183a', '#0a0e20', '#080b18']))
  light(context, middle, 420, 760, '72 56 150', 0.55)
  light(context, middle, 470, 460, '232 200 120', 0.3)
  light(context, middle, CARD_HEIGHT + 120, 640, '232 200 120', 0.22)

  const gold = ['232 200 120', '255 206 92', '250 240 212']
  glowingBurst(context, random, { x: 205, y: 300, radius: 290, rays: 110, colours: gold, strength: 0.8 })
  glowingBurst(context, random, { x: 895, y: 250, radius: 270, rays: 105, colours: gold, strength: 0.85 })
  glowingBurst(context, random, { x: 560, y: 90, radius: 190, rays: 70, colours: ['250 240 212', '185 168 238'], strength: 0.5 })
  glowingBurst(context, random, { x: 60, y: 1130, radius: 210, rays: 70, colours: gold, strength: 0.45 })
  glowingBurst(context, random, { x: 1030, y: 1080, radius: 230, rays: 75, colours: gold, strength: 0.45 })

  context.save()
  context.globalCompositeOperation = 'lighter'
  for (let left = 170; left > 0; left -= 1) {
    const size = random.between(1.5, 4) * (left % 9 === 0 ? 3 : 1)
    light(context, random.between(0, CARD_WIDTH), random.between(0, CARD_HEIGHT), size, random.pick(gold), random.between(0.3, 0.9))
  }
  context.restore()

  // Quietens the sky behind the heading and the message.
  for (const [y, flatten, strength] of [[268, 0.2, 1], [268, 0.13, 0.8], [900, 0.62, 0.95]]) {
    context.save()
    context.translate(middle, y)
    context.scale(1, flatten)
    light(context, 0, 0, 760, '14 18 42', strength)
    context.restore()
  }

  context.strokeStyle = 'rgb(232 200 120 / 0.65)'
  context.lineWidth = 2
  context.strokeRect(42, 42, CARD_WIDTH - 84, CARD_HEIGHT - 84)
  context.strokeStyle = 'rgb(232 200 120 / 0.25)'
  context.lineWidth = 1
  context.strokeRect(54, 54, CARD_WIDTH - 108, CARD_HEIGHT - 108)

  const centred = { align: 'center' }
  drawMark(context, middle, 112, 19, '#e8c878')
  pen.spaced(text.brand, middle, 170, { ...centred, weight: 500, size: 23, tracking: 0.3, fill: '#f3dfa9' })
  pen.line(text.heading, middle, 302, { ...centred, font: 'display', size: 98, fill: CHAMPAGNE })
  pen.line(text.year, middle, 556, { ...centred, font: 'display', size: 306, fill: CHAMPAGNE })

  let y = pen.block(text.dear, middle, 684, { ...centred, font: 'display', size: 66, minSize: 40, maxLines: 2, width: 880, leading: 1.12, fill: '#f8f5ef' })
  y = pen.block(text.message, middle, y + 78, { ...centred, size: 36, width: 860, leading: 1.5, fill: '#e9e6e4' })
  pen.block(text.closing, middle, y + 100, { ...centred, font: 'display', size: 54, width: 860, leading: 1.25, fill: '#f3dfa9' })

  const style = { weight: 500, size: 31, minSize: 22, fill: '#f8f5ef' }
  const nameWidth = Math.min(pen.measure(guest.country.name, style), 700)
  const start = middle - (nameWidth + 98) / 2
  drawFlag(context, flag, start, 1193, 78, 'rgb(250 240 212 / 0.5)')
  pen.block(guest.country.name, start + 98, 1230, { ...style, maxLines: 1, width: 700 })
}

/** A bright poster: bold type in party colours, printed fireworks and confetti. */
function colorfulCelebration({ context, pen, guest, flag, text }) {
  const random = createRandom(31)
  const [yellow, pink, orange, aqua, white] = ['#ffd84d', '#ff9ccb', '#ff8a4c', '#5fe6d8', '#ffffff']
  const left = 84

  fill(context, stopsDown(context, ['#3a2fe0', '#2a27c4', '#4a1fb0']))
  context.fillStyle = 'rgb(255 255 255 / 0.05)'
  for (const [x, y, radius] of [[900, 210, 430], [150, 1300, 380]]) {
    context.beginPath()
    context.arc(x, y, radius, 0, FULL_TURN)
    context.fill()
  }

  const bursts = [
    { x: 918, y: 160, radius: 165, rays: 16, colours: [yellow, pink, white], turn: 0.1 },
    { x: 632, y: 582, radius: 88, rays: 12, colours: [aqua, white, yellow], turn: 0.3 },
    { x: 926, y: 606, radius: 128, rays: 14, colours: [orange, yellow, pink] },
    { x: 990, y: 1214, radius: 205, rays: 16, colours: [pink, aqua, yellow], turn: 0.2 },
  ]
  for (const burst of bursts) graphicBurst(context, burst)

  // Confetti keeps to the edges and the gaps, away from the words and the fireworks.
  const words = [[60, 60, 560, 160], [60, 170, 610, 640], [60, 330, 930, 490], [60, 670, 985, 1290]]
  const isTaken = (x, y) =>
    words.some(([x1, y1, x2, y2]) => x > x1 && x < x2 && y > y1 && y < y2) ||
    bursts.some((burst) => Math.hypot(x - burst.x, y - burst.y) < burst.radius + 24)
  for (let placed = 0, tries = 0; placed < 80 && tries < 1200; tries += 1) {
    const x = random.between(-10, CARD_WIDTH + 10)
    const y = random.between(-10, CARD_HEIGHT + 10)
    if (isTaken(x, y)) continue
    placed += 1
    context.save()
    context.translate(x, y)
    context.rotate(random.between(0, FULL_TURN))
    context.fillStyle = random.pick([yellow, pink, orange, aqua, white])
    if (placed % 4 === 0) {
      context.beginPath()
      context.arc(0, 0, random.between(5, 10), 0, FULL_TURN)
      context.fill()
    } else {
      const width = random.between(14, 28)
      context.fillRect(-width / 2, -width / 5, width, width * 0.4)
    }
    context.restore()
  }

  drawMark(context, left + 19, 112, 19, white)
  pen.spaced(text.brand, left + 56, 121, { weight: 600, size: 25, tracking: 0.16, fill: white })

  const bold = { weight: 600, size: 164 }
  const [happy, ...newYear] = text.heading.split(' ')
  pen.line(happy, left - 8, 308, { ...bold, fill: yellow })
  pen.line(newYear.join(' '), left - 8, 462, { ...bold, fill: white })
  pen.line(text.year, left - 8, 616, { ...bold, fill: pink })

  let y = pen.block(text.dear, left, 768, { weight: 600, size: 62, minSize: 38, maxLines: 2, width: 860, leading: 1.12, fill: yellow })
  y = pen.block(text.message, left, y + 72, { weight: 500, size: 37, width: 900, leading: 1.42, fill: white })
  pen.block(text.closing, left, y + 92, { weight: 600, size: 49, width: 780, leading: 1.24, fill: '#a9f5ec' })

  drawFlag(context, flag, left, 1206, 84, 'rgb(255 255 255 / 0.7)')
  pen.block(guest.country.name, left + 106, 1246, { weight: 600, size: 33, minSize: 22, maxLines: 1, width: 560, fill: white })
}

/** Ivory paper, dark ink and one engraved firework in gold. */
function elegantMinimal({ context, pen, guest, flag, text }) {
  const random = createRandom(12)
  const [ink, soft, gold] = ['#11182b', '#3b4258', '#7d6128']
  const left = 104
  const right = CARD_WIDTH - 104

  fill(context, '#f8f5ef')
  engravedBurst(context, random, { x: 905, y: 190, radius: 278, colour: '#c79f4e' })

  drawMark(context, left + 17, 122, 17, ink)
  pen.spaced(text.brand, left + 50, 130, { weight: 500, size: 21, tracking: 0.24, fill: ink })

  const large = { font: 'display', size: 122 }
  const [happy, ...newYear] = text.heading.split(' ')
  pen.line(happy, left - 4, 398, { ...large, fill: ink })
  pen.line(newYear.join(' '), left - 4, 524, { ...large, fill: ink })
  pen.line(text.year, left - 4, 650, { ...large, fill: '#a07e38' })

  let y = pen.block(text.dear, left, 784, { font: 'display', size: 56, minSize: 34, maxLines: 2, width: right - left, leading: 1.14, fill: ink })
  y = pen.block(text.message, left, y + 68, { size: 34, width: 860, leading: 1.55, fill: soft })
  pen.block(text.closing, left, y + 84, { font: 'display', size: 45, width: 780, leading: 1.3, fill: gold })

  context.fillStyle = '#c79f4e'
  context.fillRect(left, 1176, right - left, 1.5)
  drawFlag(context, flag, left, 1206, 66, 'rgb(17 24 43 / 0.25)')
  pen.block(guest.country.name, left + 86, 1238, { weight: 500, size: 27, minSize: 20, maxLines: 1, width: 720, fill: ink })
}

/** The first design is the one shown to begin with. Names are in src/content/site.js. */
export const DESIGNS = {
  gold: midnightGold,
  colorful: colorfulCelebration,
  minimal: elegantMinimal,
}
