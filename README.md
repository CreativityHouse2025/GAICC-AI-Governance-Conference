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
pnpm dev           # http://localhost:3005/gaicc, reloads as you edit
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
  content/event.ts       All copy and data: dates, programme, speakers, venue, links
  content/legal.ts       Facts for the policy pages (company name, contact email, draft flag)
  app/
    layout.tsx           Fonts, <head> metadata, Open Graph
    page.tsx             Section order + schema.org Event data
    register/            Registration form, Stripe Checkout action, confirmation pages
    (legal)/             Privacy, terms and refund pages (/privacy, /terms, /refunds)
    api/stripe/webhook/  Stripe → GoHighLevel after payment or refund
    globals.css          All styles (tokens at the top)
    sitemap.ts, robots.ts, icon.png
  components/            One component per section, plus:
    Countdown.tsx        Live countdown (client component)
    EarlyBird.tsx        Early-bird line, hides itself after the deadline
  lib/
    registration/        Form choices (= tracker dropdowns), validation, prices, sheet rows
    stripe.ts, ghl.ts    Server-only clients
    use-now.ts           Shared clock; returns null while prerendering
    site.ts              Public site URL
public/images/           Logos, speaker and venue photos
                         (the conference video is on Bunny Stream; see VIDEO_URL in event.ts)
```

Most content changes only need `src/content/event.ts`.

## Registration and payment

1. The visitor fills in `/register`: pay online, or HRD Corp claim (no payment).
2. Pay online: the server checks the form, prices it from `tickets` in `event.ts`, creates a
   Stripe customer (so Checkout opens with their email filled in) and redirects to Stripe Checkout.
   The whole booking rides along as Checkout metadata; nothing is stored on our side.
3. Stripe calls `/gaicc/api/stripe/webhook`. It rebuilds the row for the tracker's
   "Stripe - Direct Payment" tab and sends it to GoHighLevel (contact, tags, note, and the optional
   inbound webhook). A stamp on the PaymentIntent stops duplicate deliveries. Refunds update the status.
4. HRD Corp registrations go straight to GoHighLevel, one row per participant for the "HRD Corp" tab.

Set the keys in `.env.local` (see `.env.example`). To test payments locally:
`stripe listen --forward-to localhost:3005/gaicc/api/stripe/webhook`, then pay with card 4242 4242 4242 4242.

## Still to do

- Policy pages (`/privacy`, `/terms`, `/refunds`) are drafts. Fill in `src/content/legal.ts`, replace every
  highlighted "To confirm" placeholder with GAICC's wording, then set `legal.draft` to false. That removes the
  draft banner, allows indexing and adds the pages to the sitemap.

- `footerLinks` in `src/content/event.ts`: LinkedIn and Contact have no URL yet (hidden until set).

## Deploy

Hosted on Vercel (Creativity House team, project `gaicc-ai-governance-conference`). Every push to
`main` goes live; every branch gets a preview link.

The site lives under **`/gaicc`** (`basePath` in `next.config.ts`, value in `src/lib/base-path.ts`):
locally at http://localhost:3005/gaicc, on Vercel at https://gaicc-ai-governance-conference.vercel.app/gaicc.
Image `src` values and plain `<a>` links need `withBase()`; `next/link` adds the prefix itself.

`NEXT_PUBLIC_SITE_URL` is the public URL including `/gaicc`, used for canonical links, Open Graph and
the sitemap. Leave it unset until the main domain forwards `/gaicc` (the vercel.app address is used),
then set it to `https://www.creativity-house.com/gaicc`. Stripe's return links follow the visitor's
own host, so they work on every address.

### Hosting under creativity-house.com/gaicc

The main Creativity House site (a separate Next.js project) forwards `/gaicc` here (Next.js
multi-zones). It needs two changes:

1. Rewrites in its `next.config`:

   ```js
   async rewrites() {
     return {
       beforeFiles: [
         { source: "/gaicc", destination: "https://gaicc-ai-governance-conference.vercel.app/gaicc" },
         { source: "/gaicc/:path*", destination: "https://gaicc-ai-governance-conference.vercel.app/gaicc/:path*" },
       ],
     };
   }
   ```

2. Its language middleware (`middleware.ts` / `proxy.ts`) must leave `/gaicc` alone, otherwise
   `/gaicc` is redirected to `/ar/gaicc` before the rewrite runs. Either add `gaicc` to the
   exclusions in its `matcher`, or return early: `if (pathname.startsWith("/gaicc")) return NextResponse.next();`

Its `robots.txt` can list `Sitemap: https://www.creativity-house.com/gaicc/sitemap.xml`. When the
conference is over, removing the two rewrites takes the page down.
