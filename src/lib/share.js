import { inSentence } from '../content/greetings'
import { card, site } from '../content/site'

/** The greeting as a message from the visitor to their friends. */
export function wishesText(guest) {
  const { article, name: country } = inSentence(guest.country)
  return [
    `✨ ${card.greeting} ✨`,
    card.message,
    card.closing,
    `${card.from} ${guest.name}, ${article}${country}`,
  ].join('\n\n')
}

/** The greeting followed by an invitation to visit the site. */
export const wishesWithLink = (guest) => `${wishesText(guest)}\n\n${card.invite}\n${site.url}`

export const whatsappLink = (guest) => `https://wa.me/?text=${encodeURIComponent(wishesWithLink(guest))}`

/** Saves a file through the browser's normal download. */
export function saveFile(file) {
  const address = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = address
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  // Some browsers read the file a moment after the click.
  setTimeout(() => URL.revokeObjectURL(address), 30_000)
}

/** True inside the browsers built into social apps, where downloads may be blocked. */
export const isInAppBrowser = () => /Instagram|FBAN|FBAV|Messenger|Snapchat|Line\/|; wv\)/.test(navigator.userAgent)

/** True when the browser can hand this file to other apps. */
export const canShareFile = (file) => Boolean(navigator.canShare?.({ files: [file] }))

/** Copies text, including in browsers where the clipboard needs a selected field. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const field = document.createElement('textarea')
    field.value = text
    field.style.cssText = 'position:fixed;top:0;opacity:0'
    document.body.append(field)
    field.select()
    const copied = document.execCommand('copy')
    field.remove()
    if (!copied) throw new Error('Copying is not allowed here')
  }
}
