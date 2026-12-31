const FONTS = {
  display: "'Bodoni Moda Variable', Didot, 'Bodoni MT', Georgia, serif",
  sans: "'Hanken Grotesk Variable', 'Segoe UI', system-ui, sans-serif",
}

/**
 * Text is always set at this size and scaled up. Bodoni thins its hairlines as its type size
 * grows, so setting it small keeps the strokes sturdy, as the headings on the site do.
 */
const SET_SIZE = 30

const graphemes = (text) =>
  Intl.Segmenter
    ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), ({ segment }) => segment)
    : Array.from(text)

/** The champagne sheen used for large type on the site. */
export const CHAMPAGNE = [
  [0, '#faf0d4'],
  [0.5, '#e8c878'],
  [1, '#b48e46'],
]

/**
 * Text drawing for a canvas. A style is { font, weight, size, fill }, where `font` is 'display' or
 * 'sans' and `fill` is a colour or a list of [position, colour] stops running down the letters.
 */
export function createPen(context) {
  function setFont({ font = 'sans', weight = 400 }) {
    context.font = `${weight} ${SET_SIZE}px ${FONTS[font]}`
  }

  function measure(text, style) {
    setFont(style)
    return (context.measureText(text).width * style.size) / SET_SIZE
  }

  /** Breaks text into lines no wider than `width`. A single word that is too wide is split. */
  function wrap(text, style, width) {
    const lines = []
    let line = ''
    let split = false

    for (const word of text.split(' ')) {
      const joined = line ? `${line} ${word}` : word
      if (measure(joined, style) <= width) {
        line = joined
        continue
      }
      if (line) lines.push(line)
      line = word
      if (measure(word, style) <= width) continue

      split = true
      line = ''
      for (const letter of graphemes(word)) {
        if (line && measure(line + letter, style) > width) {
          lines.push(line)
          line = ''
        }
        line += letter
      }
    }
    lines.push(line)
    return { lines, split }
  }

  /** Narrows the lines as far as possible without adding another, so they end up similar in length. */
  function balance(text, style, width) {
    const { lines } = wrap(text, style, width)
    if (lines.length === 1) return lines
    let best = lines
    for (let narrower = width - 12; narrower > width * 0.5; narrower -= 12) {
      const attempt = wrap(text, style, narrower)
      if (attempt.split || attempt.lines.length > lines.length) break
      best = attempt.lines
    }
    return best
  }

  /** Draws one line with its baseline at `y`. */
  function line(text, x, y, { align = 'left', fill = '#000', ...style }) {
    setFont(style)
    context.save()
    context.translate(x, y)
    context.scale(style.size / SET_SIZE, style.size / SET_SIZE)
    context.textAlign = align
    if (Array.isArray(fill)) {
      const gradient = context.createLinearGradient(0, SET_SIZE * -0.74, 0, SET_SIZE * 0.06)
      for (const [position, colour] of fill) gradient.addColorStop(position, colour)
      context.fillStyle = gradient
    } else {
      context.fillStyle = fill
    }
    context.fillText(text, 0, 0)
    context.restore()
  }

  /** Draws a line with space between its letters, `tracking` as a share of the size. */
  function spaced(text, x, y, { align = 'left', tracking, ...style }) {
    const letters = [...text]
    const gap = tracking * style.size
    const total = letters.reduce((sum, letter) => sum + measure(letter, style) + gap, -gap)
    let left = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x
    for (const letter of letters) {
      line(letter, left, y, style)
      left += measure(letter, style) + gap
    }
    return total
  }

  /**
   * Draws text over as many lines as it needs, starting at baseline `y`. With `maxLines` it shrinks
   * to fit, down to `minSize`. Returns the baseline of the last line.
   */
  function block(text, x, y, { width, leading = 1.4, maxLines = Infinity, minSize = 20, ...style }) {
    let { size } = style
    while (size > minSize) {
      const { lines, split } = wrap(text, { ...style, size }, width)
      if (lines.length <= maxLines && !split) break
      size -= 2
    }
    const lines = balance(text, { ...style, size }, width)
    lines.forEach((content, index) => line(content, x, y + index * size * leading, { ...style, size }))
    return y + (lines.length - 1) * size * leading
  }

  return { measure, line, spaced, block }
}
