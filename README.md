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
    effects/   Ambient visuals (gold particles, falling snow)
    layout/    Header, footer, wordmark, skip link
    ui/        Button, Container, Section, SectionHeading, Reveal, SnowToggle
  content/     All page copy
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
- **Snow amount, speed and fade time:** settings at the top of
  `src/components/effects/Snowfall.jsx`.

Framer Motion handles component states and scroll reveals. GSAP handles multi-part
timelines such as the dial. Both respect the visitor's reduced motion setting.
