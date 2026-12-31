import { useLayoutEffect, useRef } from 'react'
import { drawCard } from '../../../lib/card/card'
import { CARD_HEIGHT, CARD_WIDTH } from '../../../lib/card/designs'

/** Draws one card at `width` CSS pixels, sharp enough for the screen it is on. */
export function CardCanvas({ design, guest, assets, width, className, ...props }) {
  const canvasRef = useRef(null)

  useLayoutEffect(() => {
    const density = Math.min(window.devicePixelRatio || 1, 2.5)
    drawCard(canvasRef.current, { design, guest, assets, scale: (width * density) / CARD_WIDTH })
  }, [design, guest, assets, width])

  return (
    <canvas
      ref={canvasRef}
      width={CARD_WIDTH}
      height={CARD_HEIGHT}
      className={`block aspect-4/5 w-full ${className ?? ''}`}
      {...props}
    />
  )
}
