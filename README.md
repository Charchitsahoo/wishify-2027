# Midnight 2027

A New Year celebration site for the last hours of 2026 and the first minute of 2027.
It runs entirely in the browser: no backend, database, accounts or paid services.

## Commands

| Command           | Purpose                                |
| ----------------- | -------------------------------------- |
| `npm install`     | Install dependencies                   |
| `npm run dev`     | Start the development server           |
| `npm run lint`    | Check the code with Oxlint             |
| `npm run build`   | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally     |

Requires Node 20.19 or later, or 22.12 or later.

## Structure

```
src/
  components/
    effects/   Night sky, ambient light, falling snow, click light
    layout/    Header, footer, wordmark, skip link
    ui/        Button, Container, Section, SectionHeading, Reveal, icons and toggles
  content/     All page copy
  data/        Country list
  hooks/       Shared React hooks
  lib/         Motion values and small helpers
  sections/    Landing page sections, in page order
  styles/      Design tokens, base styles, custom utilities
```

## Where to change things

- **Colours, type, spacing, shadows:** `src/styles/tokens.css`. Tailwind 4 is configured
  there with `@theme`, so there is no `tailwind.config.js`.
- **Wording:** `src/content/site.js`.
- **Animation speed and easing:** `src/lib/motion.js`.
- **Stars, dust and sparkles:** `COUNTS` at the top of
  `src/components/effects/ParticleField.jsx`.
- **Snow amount, speed and fade time:** settings at the top of
  `src/components/effects/Snowfall.jsx`.

Framer Motion handles component states and scroll reveals. GSAP handles multi-part
timelines such as the dial, and the hero parallax. Both respect the visitor's reduced motion setting.

## Countries and flags

`src/data/countries.js` lists every ISO 3166-1 country and territory, plus Kosovo. Flags come
from the open-source [country-flag-icons](https://www.npmjs.com/package/country-flag-icons)
package (MIT) and are served as separate small files, so a browser only downloads the ones it
shows. Nothing is requested from an outside service.

## The New Year reveal

Sealing the invitation stores the guest in `src/App.jsx` and opens `RevealStage`:

```js
guest = { name: 'Ananya', country: { code: 'IN', name: 'India', flag: '/assets/IN.svg' } }
```

| To change | Edit |
| --- | --- |
| Wording of every scene | `celebration` in `src/content/site.js` |
| Greetings for each country | `src/content/greetings.js` |
| Timing, countdown and firework order | the constants and shell lists in `src/sections/reveal/useCelebration.js` |
| Firework patterns and colours | `src/lib/fireworks.js` |
| Confetti shapes and colours | `src/lib/confetti.js` |
| Music and sound effects | `src/lib/soundscape.js` |

The opening is one GSAP timeline, and the fireworks run on the same clock, so they stay in step.
With reduced motion the greeting appears at once, over a still picture of fireworks.

Sound is off until the visitor turns it on. The music is an original arrangement of the
traditional, public-domain tune "Auld Lang Syne", and it and every sound effect are generated in
the browser, so there are no audio files. Music, sound effects, volume and visual effects each have
their own control, and everything except the volume is remembered for the next visit.

## Greeting card and sharing

`src/lib/card/designs.js` draws the three card designs on a canvas. The preview and the download
use the same drawing code, so the saved PNG (1620 x 2025) always matches what is on screen. Wording
is in `card` in `src/content/site.js`.

Shared messages link to `VITE_SITE_URL`, set in `.env`. Without it, the current address is used.

## Fonts

Bodoni Moda and Hanken Grotesk (SIL Open Font License) are served with the site.
`src/styles/fonts.css` lists the alphabets that are included.

## Deploying to Vercel

1. On [vercel.com](https://vercel.com), choose **Add New > Project** and import this GitHub repository.
2. Vercel reads the settings from `vercel.json`: framework Vite, build command `npm run build`,
   output directory `dist`. Nothing needs to be typed in.
3. Choose **Deploy**. Later pushes to `main` are deployed automatically.

The site is a single page without routes, so no rewrites are needed. It has no secrets: the only
variable is the public address in `.env`.

If the address changes, update it in `.env`, `public/robots.txt` and `public/sitemap.xml`. The image
shown when the link is shared is `public/share.jpg`.
