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
| `/studio` | About the studio and how it works |
| `/journal` | Journal landing (first entries to come) |
| `/enquire` | Enquiry form (`?type=interior-design` etc. preselects a project type) |
| `/work/[slug]` | One page per project in "Selected work" |

## Editing content

Contact details, services and projects all live in **`src/lib/site.ts`**.
The design showed the email as `[NEW EMAIL]@designbyquartz.com`; it is set to
`hello@designbyquartz.com` there until the real address is chosen.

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
npm run test:e2e                     # Playwright: layout, navigation, menu, form, API, a11y, SEO, motion
node scripts/load-test.mjs http://localhost:3000 20 50   # 20s at 50 concurrent users
```
