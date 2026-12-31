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

## Adding the celebration

When the invitation is sealed, `src/App.jsx` stores the guest and shows `RevealStage`:

```js
guest = { name: 'Ananya', country: { code: 'IN', name: 'India', flag: '/assets/IN.svg' } }
```

Pass the celebration as children and it replaces the holding message:

```jsx
<RevealStage key="reveal" guest={guest} onEdit={handleEdit}>
  <Celebration guest={guest} />
</RevealStage>
```

The landing page stays mounted but hidden behind the stage, so going back with `handleEdit`
returns to the form with everything still filled in.
