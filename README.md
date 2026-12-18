# Quartz Projects website

Marketing site for **Quartz Projects** (designbyquartz.com), built from the
"Concept C · Evening" homepage design.

- **Framework:** Next.js 16 (App Router), React 19, TypeScript, plain CSS.
- **Fonts:** Cormorant Garamond (headings) and Jost (text), self-hosted via `next/font`.
- **Hosting:** Vercel. Every push gets a preview deployment; the production branch deploys to production.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Homepage, matched to the design at 1440px |
| `/interior-design`, `/retail-commercial`, `/3d-design` | Service pages |
| `/work` | Portfolio, filterable by service (`?filter=3d-design` etc.) |
| `/work/[slug]` | One page per project. Clicking a project tile opens it in a pop-up gallery instead; these pages are what shared links, search engines and visitors without JavaScript get |
| `/studio` | About the studio and how it works |
| `/journal`, `/journal/[slug]` | Journal posts, written in MDX (see below). Hidden until a post is published |
| `/enquire` | Enquiry form (`?type=interior-design` etc. preselects a project type) |

## Editing content

| What | Where |
| --- | --- |
| Contact details: phone, email, area, address, social profiles | `src/lib/site.ts` (the only place they are written) |
| Services and their pages | `src/lib/services.ts` |
| Projects and their pictures | `src/lib/projects.ts`, pictures in `src/assets/work/` |
| Journal posts | `content/journal/` (see below) |
| Colours | the variables at the top of `src/app/globals.css` |

The design showed the email as `[NEW EMAIL]@designbyquartz.com`; it is set to
`hello@designbyquartz.com` until the real address is chosen. Details still to be
supplied are marked `TODO(client)`: `git grep "TODO(client)"` lists them.

## Journal

The Journal is switched off until there is something real to read: while no post is
published, `/journal` is a 404 and nothing links to it (header, footer, sitemap). Publishing
the first post (`draft: false`) adds a Journal link to the footer and the sitemap automatically.

The three placeholder articles written at launch are kept in `content/journal/_drafts/`,
which is never built. Move a file up into `content/journal/` to work on it.

Each post is one file in **`content/journal/`**; the file name becomes the address
(`my-post.mdx` → `/journal/my-post`). Posts are Markdown with a short header:

```mdx
---
title: "Post title"
date: 2026-12-02
excerpt: "One or two sentences for the journal page, search results and social cards."
cover: work/boutique-fit-out.jpg
coverAlt: "What the cover shows, for people who can't see it"
service: retail-commercial
draft: true
---

The post starts here. Use ## for section headings and [links](/3d-design) as usual.
```

- `cover` is an image in `src/assets/` (add new ones under `src/assets/journal/`).
  `coverPosition: 50% 40%` picks which part survives cropping; `updated:` records an edit date.
- `service` (optional) sets the project type the closing "Start a conversation" link asks about.
- Reading time, the Article structured data and older/newer links are worked out automatically.
- **Drafts** (`draft: true`) appear with a "Draft for review" banner on preview deployments and
  locally, never on the live site, and are kept out of search engines and the sitemap.
  To publish, change it to `draft: false` (or remove the line).
- The build stops with the file name if a post is missing a field or its cover image.

## Search engines and the domain

- Canonical links, the sitemap, robots.txt, share cards and structured data all use
  `NEXT_PUBLIC_SITE_URL`, which defaults to `https://designbyquartz.com`. Nothing points
  at a `*.vercel.app` address.
- Only the production deployment is indexed. Previews and local builds send
  `noindex` (a meta tag on every page and an `X-Robots-Tag` header on every response,
  images included) and robots.txt turns crawlers away.
- The sitemap lists every public page, project and published journal post.
- The business is described to search engines as a LocalBusiness with logo, phone, email,
  address and the services it offers. Details still to come are marked `TODO(client)` in
  `src/lib/site.ts`: run `git grep "TODO(client)"` to list them.

## Enquiry form delivery

The form validates in the browser and again on the server (`/api/enquire`), then emails
the enquiry to the studio through [Resend](https://resend.com).

**To switch delivery on:** create a Resend account, verify the `designbyquartz.com`
domain there (Resend gives the DNS records to add), create an API key, then set these in
Vercel (Project → Settings → Environment Variables, for Production and Preview) and redeploy:

| Variable | Required | What it is |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | The Resend API key (`re_…`). Keep it secret; never commit it. |
| `ENQUIRY_TO_EMAIL` | Yes | Where enquiries go. Several addresses can be separated by commas. |
| `ENQUIRY_FROM_EMAIL` | Recommended | The sender, on the verified domain, e.g. `Quartz Projects website <website@designbyquartz.com>`. Without it Resend's test sender is used, which only delivers to the Resend account's own address. |
| `NEXT_PUBLIC_SITE_URL` | No | The live site's address. Defaults to `https://designbyquartz.com`. |
| `ENQUIRY_RATE_LIMIT` | No | Enquiries allowed per visitor per 10 minutes. Defaults to 5. |
| `DEPLOY_ENV` | Off Vercel only | Set to `production` on the live site when hosting somewhere other than Vercel. |
| `RESEND_API_URL` | No | Testing only: sends to a stand-in for Resend. Leave unset. |

What visitors see:

- **Delivered:** the API answers `delivered: true` only after Resend has accepted the
  email, and the form is replaced by "Enquiry sent · Thank you, [name]". The reply-to is
  the visitor's address, so the studio can answer straight from its inbox.
- **Email not set up yet** (no key or recipient): nothing is lost. The visitor is shown
  their enquiry ready to send from their own email app, or to copy, addressed to the studio.
- **Resend refuses or is down:** the visitor is told it hasn't been sent, keeps everything
  they typed, and can try again or send it by email.

It also works with JavaScript turned off (a normal form post that lands on
`/enquire/thank-you`), and has a spam honeypot, a per-visitor rate limit, a 20 KB size cap
and a same-origin check. `tests/e2e/delivery.spec.ts` runs the built site with email
configured against a stand-in for Resend and checks each of these outcomes.

## Development

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

## Speed and accessibility

- **Home page hero.** It is the largest thing on the home page, so it sets the page's
  load time (LCP). `npm run build` and `npm run dev` first run `scripts/hero-images.mjs`,
  which turns `src/assets/hero-bar-dining.jpg` into AVIF and WebP files in
  `public/media/hero/` (not committed). The page preloads the right size and shows it
  as soon as it arrives, with no placeholder or fade. These are plain static files, so
  the first visitor after a deploy never waits for an image to be encoded. To change
  the hero, replace that JPEG and rebuild.
- **Other pictures** go through `next/image`. The first picture on each page is
  preloaded; the rest load as they come into view.
- **Tap targets.** Every link, button and field is at least 44×44px.
  `tests/e2e/tap-targets.spec.ts` checks this on every page, in the menus and in each
  state of the enquiry form, on a phone and a desktop. Links inside a sentence get
  their extra height from invisible padding, so the text doesn't move (see "Tap
  targets" in `src/styles/controls.css`).
- **Header.** It condenses once the page has scrolled 40px, slides away while you scroll
  down and comes back on any scroll up. It stays put while a menu is open, while someone
  is typing in a form, and when a keyboard user tabs into it. Its height is reserved in
  the page, so nothing below it moves.
- **Phone action bar.** Below 900px, Call and "Book a consultation" stay at the foot of
  the screen. It needs no JavaScript; the stylesheet hides it on `/enquire`, while the menu
  or lightbox is open, and while a text field has focus (so it never sits on the keyboard).
- **Motion.** Nothing is animated in step with scrolling. With "reduce motion" switched
  on, the header and menus change at once, the portfolio filter changes at once, and
  the lightbox only fades.
- **Pointer effects.** With a mouse or trackpad, and motion allowed, a custom cursor
  replaces the system one (a dot and a ring that becomes a "View" disc over pictures,
  set by `data-cursor="Label"`), a soft glow follows the pointer, buttons marked
  `data-magnetic` lean towards it and cards in a `data-spotlight` group catch its light
  at their edges. Text fields keep the normal text cursor. Touch screens and reduced
  motion get none of this. The code is `src/components/PointerEffects.tsx` and
  `src/styles/pointer.css`; the colours are tokens in `globals.css`.

## Tests

```bash
npm run build
npm run test:e2e                     # Playwright: layout, navigation, menu, portfolio, lightbox,
                                     # journal, form, API, a11y, tap targets, SEO, motion,
                                     # pointer effects
                                     # (as a preview build)
npm run test:e2e:production          # rebuilds as the live site and checks indexing, robots and drafts
npm run test:e2e:journal             # rebuilds with the _drafts posts (as drafts) and tests the
                                     # article template; run `npm run build` again afterwards
node scripts/load-test.mjs http://localhost:3000 20 50   # 20s at 50 concurrent users
```
