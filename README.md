# Creativity House × GAICC AI Governance Conference 2027

Landing page for Creativity House's sponsorship of the GAICC AI Governance Conference,
24 January 2027, The Majestic Hotel Kuala Lumpur.

Built with Next.js 16 (App Router), React 19 and TypeScript. Plain CSS with the tokens in
[DESIGN.md](DESIGN.md); fonts (Inter, Outfit) load through `next/font`.

## Run it

Needs Node 20.9 or later and [pnpm](https://pnpm.io) (the version is pinned in
`package.json`; `corepack enable` or `npm i -g pnpm` installs it).

```sh
pnpm install
pnpm dev           # http://localhost:3005, reloads as you edit
```

| Script | What it does |
|---|---|
| `pnpm dev` | Development server with hot reload |
| `pnpm build` | Production build (the page is prerendered as static HTML) |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Generate route types, then `tsc --noEmit` |

Use pnpm only: don't commit a `package-lock.json` or `yarn.lock`.

## Working on it

- Branch from `main` (`feature/…`, `fix/…`, `chore/…`, `content/…`) and open a pull request.
- CI (`.github/workflows/ci.yml`) runs lint, typecheck and build on every PR; it must pass before merging.
- Describe what changed and how it was tested in the PR, with screenshots for visual changes.

## Where things live

```
src/
  content/event.ts       All copy and data: dates, programme, speakers, venue, offer, links
  app/
    layout.tsx           Fonts, <head> metadata, Open Graph
    page.tsx             Section order + schema.org Event data
    globals.css          All styles (tokens at the top)
    api/course-offer/    Receives course-discount sign-ups (placeholder, see below)
    sitemap.ts, robots.ts, icon.png
  components/            One component per section, plus:
    Countdown.tsx        Live countdown (client component)
    EarlyBird.tsx        Early-bird line, hides itself after the deadline
    CourseOffer*.tsx     Discount popup, offer section and their shared form
  lib/
    use-now.ts           Shared clock; returns null while prerendering
    course-offer.ts      Remembers if the visitor signed up or closed the popup
    site.ts              Public site URL
public/images/           Logos, speaker and venue photos
                         (the conference video is on Bunny Stream; see VIDEO_URL in event.ts)
```

Most content changes only need `src/content/event.ts`.

## Still to do

- `/api/course-offer` doesn't send anything yet: it accepts the form and answers OK.
  It needs an email service before the offer goes live.
- `footerLinks` in `src/content/event.ts`: LinkedIn and Contact have no URL yet (hidden until set).

## Deploy

Works on any Node host; Vercel needs no configuration. Set `NEXT_PUBLIC_SITE_URL` to the
public URL (see `.env.example`) so canonical links, Open Graph and the sitemap are correct.
