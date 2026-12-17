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
| `/journal`, `/journal/[slug]` | Journal posts, written in MDX (see below) |
| `/enquire` | Enquiry form (`?type=interior-design` etc. preselects a project type) |

## Editing content

Contact details, services and projects all live in **`src/lib/site.ts`**.
The design showed the email as `[NEW EMAIL]@designbyquartz.com`; it is set to
`hello@designbyquartz.com` there until the real address is chosen.

## Journal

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

The form validates in the browser and again on the server (`/api/enquire`).

- With `RESEND_API_KEY` and `ENQUIRY_TO_EMAIL` set (see `.env.example`), enquiries
  are emailed to the studio through [Resend](https://resend.com).
- Without them, nothing is lost: the visitor is shown their enquiry ready to send
  from their own email app (or to copy), addressed to the studio.

It also works with JavaScript turned off, has a spam honeypot, a per-visitor rate
limit (5 per 10 minutes), a 20 KB size cap and a same-origin check.

## Development

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

## Tests

```bash
npm run build
npm run test:e2e                     # Playwright: layout, navigation, menu, portfolio, lightbox,
                                     # journal, form, API, a11y, SEO, motion (as a preview build)
npm run test:e2e:production          # rebuilds as the live site and checks indexing, robots and drafts
node scripts/load-test.mjs http://localhost:3000 20 50   # 20s at 50 concurrent users
```
