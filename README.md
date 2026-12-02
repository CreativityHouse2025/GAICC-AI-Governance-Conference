# Creativity House × GAICC AI Governance Conference 2027

Landing page for Creativity House's sponsorship of the GAICC AI Governance Conference,
24 January 2027, The Majestic Hotel Kuala Lumpur.

Built with Next.js 16 (App Router), React 19 and TypeScript. Plain CSS with the tokens in
[DESIGN.md](DESIGN.md); fonts (Inter, Outfit) load through `next/font`.

## Run it

Needs Node 20.9 or later.

```sh
npm install
npm run dev        # http://localhost:3005, reloads as you edit
```

| Script | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (the page is prerendered as static HTML) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |

## Where things live

```
src/
  content/event.ts     All copy and data: dates, programme, speakers, venue, links
  app/
    layout.tsx         Fonts, <head> metadata, Open Graph
    page.tsx           Section order + schema.org Event data
    globals.css        All styles (tokens at the top)
    sitemap.ts, robots.ts, icon.png
  components/          One component per section
    Countdown.tsx      Live countdown (client component)
    EarlyBird.tsx      Early-bird line, hides itself after the deadline
  lib/
    use-now.ts         Shared clock; returns null while prerendering
    site.ts            Public site URL
public/images/         Logos
```

Most changes only need `src/content/event.ts`.

## Still to fill in (all in `src/content/event.ts`)

- `PARTNER_LOGO`: currently a small 116×47 PNG; swap in a higher-resolution or SVG version when available
- `VIDEO_URL`: YouTube, Vimeo or `.mp4` link
- `photo` on each speaker: put photos in `public/images/speakers/`
- `ABOUT_TEXT`: 2–3 sentences about Creativity House
- `footerLinks`: Website, LinkedIn, Contact (links with no URL are hidden)

## Deploy

Works on any Node host; Vercel needs no configuration. Set `NEXT_PUBLIC_SITE_URL` to the
public URL (see `.env.example`) so canonical links, Open Graph and the sitemap are correct.
