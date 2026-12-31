const FULL_TURN = Math.PI * 2

/** Random numbers that repeat for the same seed, so a card looks identical each time it is drawn. */
export function createRandom(seed) {
  let state = seed
  const next = () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
  return {
    between: (min, max) => min + next() * (max - min),
    pick: (list) => list[Math.floor(next() * list.length)],
  }
}

/** A soft round light. `rgb` is a colour such as '232 200 120'. */
export function light(context, x, y, radius, rgb, strength) {
  const glow = context.createRadialGradient(x, y, 0, x, y, radius)
  glow.addColorStop(0, `rgb(${rgb} / ${strength})`)
  glow.addColorStop(0.5, `rgb(${rgb} / ${strength * 0.32})`)
  glow.addColorStop(1, `rgb(${rgb} / 0)`)
  context.fillStyle = glow
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

/** A photographic firework: fine trails that brighten outwards, sink a little and end in a spark. */
export function glowingBurst(context, random, { x, y, radius, rays = 90, colours, strength = 1 }) {
  context.save()
  context.globalCompositeOperation = 'lighter'
  context.lineCap = 'round'
  light(context, x, y, radius * 0.9, colours[0], 0.2 * strength)
  for (let ray = 0; ray < rays; ray += 1) {
    const angle = random.between(0, FULL_TURN)
    // Directions spread over a sphere, seen from the front.
    const reach = radius * Math.sqrt(1 - random.between(-0.96, 0.96) ** 2) * random.between(0.86, 1.04)
    const rgb = random.pick(colours)
    const endX = x + Math.cos(angle) * reach
    const endY = y + Math.sin(angle) * reach + (reach / radius) ** 2 * radius * 0.14
    const bendX = x + Math.cos(angle) * reach * 0.6
    const bendY = y + Math.sin(angle) * reach * 0.6
    const trail = context.createLinearGradient(x, y, endX, endY)
    trail.addColorStop(0, `rgb(${rgb} / 0)`)
    trail.addColorStop(0.35, `rgb(${rgb} / ${0.12 * strength})`)
    trail.addColorStop(1, `rgb(${rgb} / ${0.85 * strength})`)
    context.strokeStyle = trail
    context.lineWidth = random.between(1, 2.4)
    context.beginPath()
    context.moveTo(x, y)
    context.quadraticCurveTo(bendX, bendY, endX, endY)
    context.stroke()
    light(context, endX, endY, random.between(5, 11), rgb, 0.9 * strength)
  }
  context.restore()
}

/** A bold printed firework: thick rays in rings of flat colour, with dots around the edge. */
export function graphicBurst(context, { x, y, radius, rays = 16, colours, turn = 0 }) {
  context.save()
  context.translate(x, y)
  context.rotate(turn)
  context.lineCap = 'round'
  const [first, second, third] = colours
  const draw = (count, from, to, width, colour, offset) => {
    context.strokeStyle = colour
    context.lineWidth = width
    for (let ray = 0; ray < count; ray += 1) {
      const angle = ((ray + offset) / count) * FULL_TURN
      context.beginPath()
      context.moveTo(Math.cos(angle) * from, Math.sin(angle) * from)
      context.lineTo(Math.cos(angle) * to, Math.sin(angle) * to)
      context.stroke()
    }
  }
  draw(rays, radius * 0.24, radius * 0.72, radius * 0.055, first, 0)
  draw(rays, radius * 0.46, radius * 0.86, radius * 0.045, second, 0.5)
  for (const [count, distance, size, colour, offset] of [
    [rays, 0.9, 0.045, third, 0],
    [rays, 1, 0.03, first, 0.5],
    [8, 0.1, 0.028, third, 0],
  ]) {
    context.fillStyle = colour
    for (let dot = 0; dot < count; dot += 1) {
      const angle = ((dot + offset) / count) * FULL_TURN
      context.beginPath()
      context.arc(Math.cos(angle) * radius * distance, Math.sin(angle) * radius * distance, radius * size, 0, FULL_TURN)
      context.fill()
    }
  }
  context.restore()
}

/** An engraved firework: hairlines of varied length, each ending in a tiny dot. */
export function engravedBurst(context, random, { x, y, radius, rays = 96, colour }) {
  context.save()
  context.strokeStyle = colour
  context.fillStyle = colour
  context.lineWidth = 1.1
  for (let ray = 0; ray < rays; ray += 1) {
    const angle = (ray / rays) * FULL_TURN
    const reach = radius * [1, 0.62, 0.82, 0.62][ray % 4] * random.between(0.97, 1.03)
    const from = radius * 0.16
    context.beginPath()
    context.moveTo(x + Math.cos(angle) * from, y + Math.sin(angle) * from)
    context.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach)
    context.stroke()
    context.beginPath()
    context.arc(x + Math.cos(angle) * (reach + 7), y + Math.sin(angle) * (reach + 7), 2.4, 0, FULL_TURN)
    context.fill()
  }
  context.restore()
}
