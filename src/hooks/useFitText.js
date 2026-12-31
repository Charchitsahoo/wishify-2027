import { useLayoutEffect } from 'react'

const MIN_SIZE = 22

/**
 * Finds the largest type size at which every [data-word] fits the width of the element
 * and the whole text fits `maxHeight`, a share of the window height. `max` is in pixels.
 * Text that is still too wide at the smallest size is allowed to break inside words.
 */
export function useFitText(ref, { text, max, maxHeight }) {
  useLayoutEffect(() => {
    const element = ref.current

    function fits(size) {
      element.style.fontSize = `${size}px`
      const words = [...element.querySelectorAll('[data-word]')]
      return (
        words.every((word) => word.offsetWidth <= element.clientWidth) &&
        element.offsetHeight <= window.innerHeight * maxHeight
      )
    }

    function fit() {
      delete element.dataset.break
      let low = MIN_SIZE
      let high = max
      if (!fits(high)) {
        while (high - low > 1) {
          const middle = (low + high) / 2
          if (fits(middle)) low = middle
          else high = middle
        }
        if (!fits(low)) element.dataset.break = ''
      }
    }

    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [ref, text, max, maxHeight])
}
