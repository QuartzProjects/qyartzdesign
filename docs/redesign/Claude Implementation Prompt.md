# Claude Implementation Prompt: Quartz Projects website redesign

> Paste this whole file into Claude Code, opened in the `QuartzProjects/qyartzdesign` repository.
> Companion files: **Final Website Design.pdf** (the approved visual spec) and **UX/UI Design Explanation.pdf** (the reasoning).
> An HTML/CSS reference prototype of every page is in `reference-prototype/` next to this file. Treat it as a visual reference, not as code to copy wholesale.

---

## 0. Your role and the rules of this job

You are implementing an approved redesign of the Quartz Projects marketing site (designbyquartz.com). The design is decided. Your job is to build it faithfully, keep everything that already works, and prove it with tests.

**Non-negotiable rules**

1. **Inspect before you change anything.** Complete section 1 and post your findings before the first edit.
2. **Preserve working functionality.** The security headers and Content-Security-Policy in `next.config.ts`, the enquiry API and its validation, email delivery through Resend, the honeypot and rate limiting, the lightbox (focus trap, swipe, URL updates), per-project pages, SEO (canonicals from `NEXT_PUBLIC_SITE_URL`, noindex outside production, sitemap, robots, JSON-LD), `next/font`, image optimisation and the existing Playwright and axe tests must keep working. If a change would break one of them, stop and explain instead.
3. **Do not change the colour palette.** Every colour token in `src/app/globals.css` stays exactly as it is: same names, same values. Add no new hex values. The "cream band" is built from existing tokens (see 4.1). Translucent variants that already exist may be reused.
4. **Keep URLs stable.** `/`, `/interior-design`, `/retail-commercial`, `/3d-design`, `/work`, `/work/[slug]`, `/studio`, `/enquire`, `/enquire/thank-you` keep their addresses. New pages are additive.
5. **No new runtime dependencies** unless this brief names one. No UI kits, animation libraries, carousels or CSS frameworks. Plain CSS in the existing file structure, React server components by default, small client components only where interaction needs them.
6. **No placeholder content ships.** Testimonials, prices, accreditations, founders' portraits and the Journal render only when real data exists. Don't invent statistics, client names, locations or quotes.
7. **No scroll-jacking, parallax or autoplay.** Motion follows section 7 and switches off under `prefers-reduced-motion`.
8. **Mobile first**, matching the existing CSS convention (base rules for small screens, `min-width` queries layered on).
9. **Small, reviewable commits.** One commit per numbered task in section 10. Run `npm run lint` and `npm run build` before each commit, and the relevant Playwright specs after each phase.
10. **Work on a branch** (for example `redesign/evening-refined`). Never push to the production branch directly. Open a pull request at the end of each phase.
11. **Service area: no regional lists.** The client decided (17 Dec) that the site must never limit where Quartz works. The only location wording is **"Based in London, working throughout the UK"** (short form: "Based in London · Working throughout the UK"). See section 3.4.
12. **Heading font: Bodoni Moda; body font: Jost (unchanged).** The client asked (17 Dec) for a new title font and to keep the description font. See 4.2.

---

## 1. Inspect the codebase first (no edits yet)

Do all of the following and report back in a short summary before editing:

1. `git log --oneline -15` and `git status`. Note the current branch and the latest commit (the design was audited against `cfa4a36`, "Step 6: faster first paint and 44px tap targets").
2. Read: `README.md`, `package.json`, `next.config.ts`, `src/app/layout.tsx`, `src/app/globals.css` (all 3,500 lines: note the token block, breakpoints 360/600/900/1101, existing component classes), `src/lib/site.ts`, `src/lib/services.ts`, `src/lib/projects.ts`, `src/lib/enquiry.ts`, `src/lib/metadata.ts`, `src/lib/journal.ts`, `src/components/*` (especially `SiteHeader`, `Lightbox`, `WorkGrid`, `WorkIndex`, `ServicePage`, `EnquiryForm`, `CtaBand`, `SiteFooter`, `HeroPicture`), `src/app/api/enquire/route.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, and every file in `tests/e2e/`.
3. Run `npm ci`, `npm run lint`, `npm run build` and `npm run test:e2e`. Record what passes and fails **before** you change anything, so you never "fix" a pre-existing failure by accident or blame yourself for one.
4. Check which earlier P0 fixes are already done (see `docs/redesign/earlier-p0-fixes.md`, otherwise: visible project images with no opacity-0 reveal, correct `sizes`/`srcset`, hero priority without fade, Journal removed from nav/footer/sitemap, mobile sticky Enquire/Call bar, single site URL env var, 44px targets). List each as done / partly done / not done.
5. List every `TODO(client)` (`git grep "TODO(client)"`).
6. Then write a plan that maps sections 4–9 of this brief onto the actual files, and flag any conflict between this brief and the code (for example a test that asserts copy that this redesign changes). Wait for confirmation only if a conflict would remove existing functionality; otherwise proceed.

---

## 2. What you are building (summary)

| Area | Today | After |
| --- | --- | --- |
| Header | Services dropdown, Work, Studio, Journal, Enquire | Services **mega menu** (Design / Build), Work, Studio · centred logo · phone + **Book a consultation**. Condenses on scroll; hides on scroll down, shows on scroll up |
| Mobile | Menu + header Enquire | Full-screen menu listing all services + **sticky Call / Book a consultation bar** |
| Home | Hero, 3 services, 4 tiles, CTA | 9 sections (see 6.1) |
| Services | 3 pages | **/services hub** + 6 service pages from one template |
| Work | Grid + lightbox | Filter chips with counts, status tags, mixed tile sizes, richer lightbox panel |
| Project page | Basic | Case study template (facts, brief/approach/outcome, gallery, next project) |
| Studio | Process + image | Story, values (cream band), founders, accreditations slot |
| Enquire | One long form | **Four guided steps** + "What happens next" panel + review + uploads |
| Thank-you | Simple | Personalised, next steps |
| Footer | One line | Four columns + legal row |
| Journal | In nav, draft posts | Hidden everywhere until a real post is published; article template restyled |

The visual reference for every item is in **Final Website Design.pdf** (page numbers in the contents page) and in `reference-prototype/*.html` (open in a browser; append `#mega`, `#menu`, `#lb`, `#condensed`, `#step1`–`#step4` to see states).

---

## 3. Architecture

Keep the current stack: **Next.js 16 App Router, React 19, TypeScript, plain CSS, next/font, next/image, MDX for the Journal, Playwright + axe tests, oxlint.**

### 3.1 Routes

```
src/app/
  page.tsx                         Home (rebuild)
  services/page.tsx                NEW  Services hub
  interior-design/page.tsx         Service template (exists)
  retail-commercial/page.tsx       Service template (exists)
  3d-design/page.tsx               Service template (exists)
  ffe-specification/page.tsx       NEW  Service template
  residential-build/page.tsx       NEW  Service template
  commercial-fit-out/page.tsx      NEW  Service template
  work/page.tsx                    Portfolio (rebuild UI, keep data flow)
  work/[slug]/page.tsx             Case study (rebuild)
  studio/page.tsx                  Studio (rebuild)
  enquire/page.tsx                 Enquiry (rebuild UI, same API)
  enquire/thank-you/page.tsx       Thank-you (rebuild)
  privacy/page.tsx                 NEW  simple text page (content TODO(client))
  accessibility/page.tsx           NEW  simple text page
  journal/...                      Keep code; hidden from nav/footer/sitemap while no published posts
  api/enquire/route.ts             Keep; extend schema (section 8)
```

Prefer generating the six service routes from data. Either keep one `page.tsx` per service that renders `<ServicePage service={getService("…")} />` (the current pattern), or add a single `src/app/[service]/page.tsx` with `generateStaticParams` and `dynamicParams = false`. Choose whichever fits the existing code with fewer moving parts and keeps the current URLs; explain the choice in the PR.

### 3.2 Data (single source of truth)

Everything a non-developer might edit stays in `src/lib/*.ts`:

- **`site.ts`**: add `replyPromise` (string, default `"within one working day"`, marked `TODO(client): confirm`), `relationship` (`"A Quartz London company"`, `TODO(client): confirm wording`), `socials` (array of `{label, href}`), and keep phone/email/address/sameAs. Remove `Journal` from `navRight`. Replace the nav arrays with the new structure (see 5.1).
- **`services.ts`**: extend `Service` with:
  - `group: "design" | "build"`, `offered: boolean`, `audience: {title, text}[]` (Who it's for, 3 items), `fromPrice?: string` (rendered only if set), `image` (hero image import + position), `relatedProjects?: string[]`.
  - Keys: `interior-design`, `retail-commercial`, `3d-design`, `ffe-specification`, `residential-build`, `commercial-fit-out`. Numerals I–VI in that order.
  - Residential Build covers extensions, loft conversions, kitchens & bathrooms, full refurbishment. Commercial Fit-Out covers retail/shopfitting, office and hospitality fit-out. **New build, commercial construction and building services trades are `offered: false` with `TODO(client)`** and are excluded from nav, hub, sitemap and form until switched on.
  - Copy for the three new services: write a first draft in the same tone as the existing three (short, concrete, no prices or timescales), and mark it `TODO(client): review`.
- **`projects.ts`**: extend `Project` with `status: "completed" | "visualisation"`, `sector: "Residential" | "Retail" | "Hospitality" | "Workplace"`, optional `location`, `year`, `brief`, `approach`, `outcome` (strings, rendered only when present), and keep `services`, `gallery`, `summary`, `scope`. Tags and filters read from these fields.
- **`content.ts` (new)** for slots: `testimonials: {quote, name, project, serviceKeys}[]` (empty), `accreditations: {name, logo, href}[]` (empty), `founders: {name, role, bio, portrait?}[]` (two entries, Luqman and Elyas, bios `TODO(client)`; render the founders section only when at least one bio is filled in), `process` (the five stages: Listen, Design, Visualise, Build, Handover with one-line copy, shared by Home, Services and Studio).
- **`enquiry.ts`**: see section 8.

### 3.4 Service area wording (client decision, 17 Dec 2026)

Remove every regional limitation ("London & the South East", "South East England", "further afield", "areas we cover") from copy, metadata and structured data. Visitors must understand that Quartz works anywhere in the UK, with a London base.

- `site.ts`: `area: "Based in London · Working throughout the UK"`; add `areaShort: "Throughout the UK"`; `description` ends "…Based in London, working throughout the UK."
- Titles: default/home title becomes `Quartz Projects · Interior design & build, London and throughout the UK`; service SEO titles use "… | London & UK" style (e.g. "Interior Design in London & across the UK"); never "South East".
- Copy that reads "across {site.area}" must be rewritten so it still reads naturally ("based in London and working throughout the UK").
- FAQ: replace "Which areas do you cover?" with "Do you work outside London?" → "Yes. We're based in London and work throughout the UK, on site and by video. Distance doesn't change how we work: you get the same designers, the same 3D and the same build team."
- 3D FAQ already says UK and abroad: keep.
- Enquiry aside: "Prefer to talk? Call or email the studio. We're based in London and work throughout the UK."
- Consultation step III: "On site anywhere in the UK, or by video if you prefer."
- Project facts: show `location` only if the client supplies a town/city per project; never show a region list.
- JSON-LD (`layout.tsx` LocalBusiness and `ServicePage` Service): `areaServed: { "@type": "Country", "name": "United Kingdom" }`. Keep `address.addressLocality: "London"` (that is the base, not the service area).
- Tests: update any spec that asserts the old area text; add a check to `seo.spec.ts` (or a new `copy.spec.ts`) that no rendered page contains "South East".
- Confirm with `git grep -n -i "south east\|further afield"` returning nothing in `src/`, `content/` and `tests/` (except that new negative test).

### 3.3 Components

Create or refactor into these components (server components unless marked **client**):

| Component | Notes |
| --- | --- |
| `SiteHeader` (**client**) | Desktop bar + mega menu + mobile menu dialog + condense/hide-on-scroll. Reuse the existing focus-trap logic from the current header/lightbox |
| `MegaMenu` | Two groups from `services.ts` (only `offered`), feature panel |
| `MobileActionBar` (**client** only for hiding on /enquire, while dialogs are open, and when the keyboard is up) | Call + Book a consultation |
| `SiteFooter` | Four columns + base row |
| `Eyebrow`, `Numeral`, `Tag`, `Button` (`variant: solid / outline`, `size: default / small`), `TextLink` | Tiny presentational components or plain class names; don't over-abstract |
| `SectionHead` | Eyebrow + H2 + optional text/link on the right |
| `ServiceCard`, `ServiceRow` | Home cards and hub rows |
| `ProjectTile` | Image, optional status tag, title, meta, optional summary; link to `/work/[slug]`, opens lightbox when JS is on |
| `EditorialWorkGrid` | Home 4-tile asymmetric layout |
| `WorkIndex` (**client**) | Filter chips with counts (URL `?filter=`), grid, lightbox |
| `Lightbox` (**client**) | Keep current behaviour; restyle; add the side panel (status, title, story, facts, two actions) |
| `ProcessSteps` | Five stages; `tone: "paper" | "dark"` |
| `CreamBand` | Section wrapper that applies the inverted tokens |
| `ConsultationBand` | Replaces `CtaBand`; three expectation steps + actions |
| `TestimonialSlot` | Renders nothing when no testimonial matches |
| `FromPrice` | Renders nothing when `fromPrice` is unset |
| `Faq` | Accordion (native `<details>` preferred) + existing FAQ schema |
| `Breadcrumbs` | `nav[aria-label=Breadcrumb]` + BreadcrumbList schema (one already exists in ServicePage; generalise it) |
| `EnquiryWizard` (**client**) | Four steps over the existing form, see section 8 |
| `ChoiceCard` | Radio/checkbox styled as card |

---

## 4. Styling

All styling stays in `src/app/globals.css` (or split into `src/styles/*.css` imported by `globals.css` if the file becomes unwieldy; keep the token block at the top of `globals.css` either way). Remove CSS that becomes dead.

### 4.1 Colour: unchanged

Use only the existing tokens:

```
--bg #1e1912  --bg-raised #2a231a  --ink #f6f3ee  --ink-nav #ede6d9  --ink-soft #cfc4b1
--ink-muted #a89c86  --gold #e9d3a4  --gold-bright #f3e2bb  --gold-deep #b58f44
--rule #8a6b28  --danger #f0a58f  (+ the existing translucent variants)
```

Add **aliases only** (no new values) for the cream band:

```css
--paper: var(--ink);            /* band background */
--on-paper: var(--bg);          /* headings */
--on-paper-soft: var(--bg-raised); /* body text, 14:1 */
--on-paper-accent: var(--rule); /* eyebrows, numerals, rules: 4.5:1 */
```

`--gold-deep` on the cream band is decorative only (2.7:1). The footer background in the prototype is a slightly darker espresso; implement it with the existing `--bg` plus a top hairline instead of a new hex, unless an existing token already matches.

Usage: espresso is the page; `--bg-raised` for alternate sections, panels, the mega menu and the lightbox panel; **one cream band per page at most** (the process on Home and service pages, values on Studio). Solid gold fills only the primary button and the active filter chip.

### 4.2 Typography

**Heading font change (client request, 17 Dec 2026):** headings, the hero title, statements and quotes move from Cormorant Garamond to **Bodoni Moda**. **Jost stays** for all body text, ledes, buttons, nav and labels (the client likes it).

- Load Bodoni Moda with `next/font/google`: `Bodoni_Moda({ subsets: ["latin"], weight: ["400"], style: ["normal", "italic"], axes: ["opsz"], display: "swap", variable: "--font-serif" })`. Keep Jost 300, 400, 500. Remove Cormorant from the font loader (keep the name only as a CSS fallback in the stack: `"Bodoni Moda", "Cormorant Garamond", Garamond, serif`).
- Bodoni is wider and higher-contrast than Cormorant, so display sizes are scaled to 0.9 of the original scale (values below already include this) and headings use weight 400, not 300.
- Set `font-variation-settings: "opsz" 96` on h1, h2, h3, `.statement` and quotes so the display optical size is used.
- Keep the font family in one CSS variable (`--font-serif`) so the client can swap it again with a one-line change. If the client later picks a different heading font (Marcellus or Fraunces were the other options shown), change only the `next/font` import and this variable.

```css
--t-display: clamp(45px, 6.66vw, 101px);   /* Home hero only, line-height .96, letter-spacing -0.015em */
--t-h1:      clamp(40px, 4.86vw, 72px);    /* line-height 1.05 */
--t-h2:      clamp(31px, 3.33vw, 50px);
--t-h3:      clamp(24px, 2vw, 30px);
--t-statement: clamp(23px, 2.43vw, 36px);  /* serif 400, line-height 1.28 */
--t-lede:    clamp(17px, 1.3vw, 19px);    /* Jost 300, 1.65 */
--t-body:    17px;  /* 16px under 900px; Jost 300, line-height 1.7, max measure 38em */
--t-small:   15px;  --t-meta: 13px (uppercase, +0.08em);  --t-eyebrow: 12px (500, +0.24em, uppercase, gold, 28px rule before)
```

Buttons and nav labels: Jost 500 (nav 400), 12.5px, letter-spacing 0.2em, uppercase. Emphasised words in headings are `<em>` (italic, `--gold`; `--on-paper-accent` on cream). The existing `*word*` → `<em>` helper in `ServicePage` stays.

### 4.3 Layout, spacing, breakpoints

- Containers: `--frame: min(100% - 2*max(20px, 4vw), 1376px)` for header and hero imagery; `--column: min(100% - 2*max(20px, 5.5vw), 1280px)` for content. 12-column grid, gutter `clamp(16px, 1.8vw, 24px)`.
- Spacing scale (8pt): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160. Section padding `clamp(80px, 9vw, 144px)`.
- Breakpoints: keep the existing ones. Under 600: single column. **600–899**: mobile header, two-column card grids, hero 4:3. **≥ 900**: desktop nav and 12-column layouts. ≥ 1101: full spacing.
- Radius 2px on buttons and fields only; images are square-cornered.

### 4.4 Components (exact values)

- **Button**: min-height 52px (small 44px), padding 0 28px (small 0 20px), 1px border `--gold`. Solid: bg `--gold`, text `--bg`; hover `--gold-bright`. Outline: transparent, text `--gold`; hover 5% gold wash + `--gold-bright`. Arrow glyph nudges 4px on hover/focus (220ms). Focus: `outline: 2px solid var(--gold-bright); outline-offset: 4px`.
- **Text link**: 12.5px uppercase tracked, gold, 1px underline 12px below the text centre that retracts left to right on hover (320ms). Min-height 44px.
- **Status tag**: absolute top-left 16px on images, `rgb(20 16 11 / .72)` background with blur, 1px `--line-soft` border, 10.5px tracked uppercase gold text. Text: "3D visualisation". Completed projects get no tag on images; status shows in the meta line.
- **Filter chip**: 44px tall pill, 1px `--line-soft` border, count in `<sup>`; active = solid gold. `aria-pressed`.
- **Fields**: 56px tall, 1px `--line-soft` border, `--field-bg`; focus border `--gold` + 2px translucent outline; error border `--danger` + message below in `--danger` 14px. Labels 11.5px uppercase tracked, `(optional)` hint in sentence case.
- **Choice card**: 1px border, 22–24px padding, custom radio/checkbox drawn with CSS on the left (real input visually hidden but focusable), selected = gold border + 5% wash. Min-height 96px (64px small).
- **Header**: 104px desktop / 76px mobile; condensed 72px / 64px with `rgb(30 25 18 / .88)` + `backdrop-filter: blur(14px)` + bottom hairline `--line-faint`; logo 92px → 40px (mobile 56px → 36px).
- **Mega menu**: `--bg-raised`, hairlines top/bottom, 48–56px vertical padding, three columns (Design list, Build list + "All services", feature image + "Not sure where to start?").
- **Mobile action bar**: fixed bottom, grid 1fr / 1.6fr, 10px padding + `env(safe-area-inset-bottom)`, translucent espresso, top hairline `--line-soft`. Add bottom padding to `body` so it never covers content. Hidden on `/enquire`, while the menu or lightbox is open, and when a text field is focused on mobile.

Full component states are on pages 07–09 of the design PDF and in `reference-prototype/components.html`.

---

## 5. Navigation

### 5.1 Structure

- Desktop left: **Services** (button, opens mega menu), **Work**, **Studio**. Centre: stacked logo (`logo-lockup.png`). Right: phone link (`site.phone.display`), **Book a consultation** (outline, small).
- Mega menu: Design (I Interior Design, II Retail & Commercial, III 3D Design & Visualisation, IV FF&E Specification) · Build (V Residential Build, VI Commercial Fit-Out) · "All services →" (/services) · feature panel (axonometric render, "Not sure where to start?" → /enquire).
- Mobile menu (full-screen dialog): Design list, Build list, Work, Studio, then **Book a consultation** (solid) and **Call** (outline), area line.
- Footer: Services (all offered), Studio (Work, About the studio, How we work → /studio#process, Book a consultation), Contact (phone, email, area, socials), base row (copyright, relationship line, Privacy, Accessibility).
- Breadcrumbs on all inner pages.
- **Journal**: not in header, footer or sitemap while `getPosts()` returns no published posts. When a published post exists, add a footer link automatically (one conditional), nothing else.

### 5.2 Behaviour

- Mega menu opens on click and on hover after a 150ms intent delay (pointer devices only); closes on Esc, outside click, or focus leaving it; focus returns to the Services button. Disclosure pattern (`aria-expanded`, `aria-controls`), **not** `role=menu`.
- Header condenses after 80px of scroll; hides when scrolling down past 120px; reappears on any upward scroll; never hides while the mega menu or mobile menu is open or a form field has focus. Use one passive scroll listener with `requestAnimationFrame`, or `IntersectionObserver` on a sentinel. No layout shift: reserve the header height.
- Mobile menu: modal dialog (`<dialog>` or the existing pattern), focus moves to Close, Tab trapped, Esc closes, background scroll locked, focus restored to Menu.

---

## 6. Pages

Copy in the prototype is the working draft: use it unless the existing data already has better studio-approved copy, in which case keep the existing copy. Anything marked TODO stays marked.

### 6.1 Home `/`

1. **Hero**: eyebrow "Interior design · 3D · Build"; H1 `Interiors with a <em>golden</em> thread.` (Display size); right column: lede + **Book a consultation** (solid) + "View our work" link; full-frame image 1376×640 (21:10; 4:5 under 600px, 4:3 at 600–899) using the living-room render with caption row "Drawing room · 3D visualisation" and "Based in London · Working throughout the UK". `priority`, no fade, `sizes="(min-width: 1440px) 1376px, 92vw"`.
2. **Studio statement**: 1/3 eyebrow + 2/3 statement paragraph; three facts (Design to build · Photoreal 3D, every stage · Homes & commercial) with hairlines; "About the studio" link.
3. **Services** (`--bg-raised`): SectionHead "What we do / Design, visualise and build, under one roof." + "All services"; four ServiceCards: Interior Design, Retail & Commercial, 3D Visualisation, Design & Build (links to /services#build or /residential-build; pick /services#build).
4. **Selected work**: EditorialWorkGrid with 4 projects chosen in data (`featured: true` on projects, ordered).
5. **Process** (cream band): five stages.
6. **Photoreal 3D**: 50/50 split, portrait render with tag, three deliverables, outline button to /3d-design.
7. **Testimonial** (`--bg-raised`): `TestimonialSlot`; hidden when empty.
8. **ConsultationBand**.
9. Footer.

### 6.2 Services hub `/services` (new)

Breadcrumbs; H1 `Design to build, <em>one</em> accountable team.`; lede. "Where does your project start?" finder: three cards (Design only · Design + 3D · Design & build) linking to `/enquire?scope=design|design-3d|design-build`. Then two groups (`#design`, `#build`) of ServiceRows. ConsultationBand. Metadata + `ItemList` of services in JSON-LD.

### 6.3 Service template (six pages)

Split hero (breadcrumbs, eyebrow "Service I · Design", H1 with `*emphasis*`, lede, Book a consultation + "See … projects", 4:5 image; image moves below text under 900px) → **Who it's for** (3) → **What's included** (6, numbered, `--bg-raised`) → **Process** (cream band) → **FromPrice** panel (hidden if unset) → **Related work** (up to 3 tiles, opens lightbox) → **FAQ** (`--bg-raised`, first item open) → ConsultationBand. Keep the existing Service, FAQ and Breadcrumb JSON-LD and unique metadata per service. The consultation button links to `/enquire?type=<service key>`.

### 6.4 Work `/work`

Intro (eyebrow, H1 `Projects, built and <em>imagined</em>.`, lede) → filter chips: All, Residential, Retail, Hospitality, Workplace, 3D visualisation (counts from data; hide a chip with 0) → result count (`aria-live="polite"`) → grid: 3 columns ≥ 900, 2 at 600–899, 1 below; tiles 4:5, every 4th–6th tile wide (span 2, 16:10) by a `wide: true` data flag; summary under the caption. Filter in the URL (`?filter=retail`), working without JS (links) and with JS (no reload). Keep the existing `?filter=3d-design` style working by mapping old values to the new ones. Clicking a tile opens the Lightbox and pushes `/work/[slug]`; Back closes it.

**Lightbox panel** (desktop 440px right; mobile below the image, the dialog scrolls): status tag, title (H2), summary/story, `<dl>` Sector · Scope · Status (· Location, Year when present), **Start a similar project** (solid, `/enquire?type=<first service>&ref=<slug>`), **View full case study** link. Thumbnails under the image, counter "02 / 05", arrows ≥ 900px, swipe on touch.

### 6.5 Case study `/work/[slug]`

Full-frame hero (1376×680; 4:5 on mobile) → head (breadcrumbs, eyebrow "Sector · Status", H1, lede) → facts row (Sector, Location, Services, Status; only present fields) → The brief / Our approach (narrative blocks, only present ones) → gallery (12-column mixed crops; each image opens the lightbox at that index) → The outcome → Next project (image + title) → ConsultationBand. Keep existing metadata and add `CreativeWork` JSON-LD if not present.

### 6.6 Studio `/studio`

Intro (H1 `Design you can see <em>before</em> it's built.`, lede on the design-and-build model) → wide image → "Our story" statement (draft, `TODO(client)`) → values (cream band; three) → process (`id="process"`) → founders (render only with real bios; portraits 4:5, monogram fallback **only if** the studio approves) → accreditations (hidden while empty) → ConsultationBand.

### 6.7 Enquire `/enquire` and thank-you

See section 8. Header stays; the mobile action bar is hidden on this route. Thank-you: logo mark, `Thank you, <em>{firstName}</em>.` (fall back to "Thank you." when no name is available, e.g. no-JS), reply promise from `site.replyPromise`, three preparation tips on raised cards, "Browse projects" + "Back to home".

### 6.8 Journal (template only)

Keep the MDX pipeline and draft behaviour. Delete the three placeholder posts **only if** the client confirmed they are placeholders (Abendo has asked for no placeholder articles: move them to `content/journal/_drafts/` excluded from the build, rather than deleting, and say so in the PR). Restyle the article page per the design PDF (720px column, 19px body, pull quotes). Hide `/journal` routes from nav, footer and sitemap while no published posts exist, and return 404 for `/journal` when empty.

### 6.9 Utility

Privacy and Accessibility pages: simple text pages using the page-intro styles, copy `TODO(client)` but with a sensible accessibility statement draft (WCAG 2.2 AA target, contact for issues). 404 page restyled with a link home and to /work.

---

## 7. Interactions and motion

Two easing tokens exist already: `--ease` (UI) and `--ease-settle` (images, panels). All of the below must be disabled (instant) under `prefers-reduced-motion: reduce`, and **no content may be hidden before JavaScript runs.**

| Interaction | Spec |
| --- | --- |
| Image hover (cards, tiles) | `transform: scale(1.035)` over 1100ms `--ease-settle`; container `overflow: hidden`; hover only on `(hover: hover)` devices |
| Arrow nudge | `translateX(4px)` 220ms on hover/focus-visible |
| Link underline | `background-size` 100% → 0% from left to right, 320ms |
| Header condense/hide | `transform: translateY(-100%)` 280ms; height change 200ms |
| Mega menu | opacity 0→1 + translateY(-8px→0), 220ms; hover intent 150ms |
| Mobile menu | fade 200ms; list items rise 12px staggered 30ms (max 8 items) |
| Text reveal | Optional, once: headings and paragraphs rise 12px + fade over 600ms when 15% visible. Add the hidden state with a class set by JS **before first paint only if** IntersectionObserver exists; images are never part of it |
| Lightbox | scrim fade 240ms; panel slides 32px (right on desktop, up on mobile) 420ms `--ease-settle`; image crossfade 260ms |
| Filter change | grid crossfade 200ms; no FLIP |
| Accordion | `grid-template-rows: 0fr → 1fr` 260ms; plus icon rotates |
| Enquiry step | outgoing fade 150ms, incoming rise 8px 240ms; focus moves to the step legend |
| Page transitions | `@view-transition { navigation: auto; }` crossfade 200ms where supported; nothing elsewhere |

The interactive 3D hero mentioned in the brief is **out of scope** for this job.

---

## 8. Enquiry journey (keep the backend, rebuild the front end)

### 8.1 Steps

1. **Project**: "What kind of project is it?" radio cards: A home · A shop or showroom · Hospitality · A workplace · 3D visualisation only · Not sure yet.
2. **Space**: Location (text, optional, autocomplete off), Property type (select: House, Flat/apartment, Period property, Shop/unit, Restaurant/bar/café, Office, Other), Rooms/areas (checkbox cards, options depend on step 1: home → Kitchen, Living spaces, Bedrooms, Bathrooms, Whole home, Extension/loft; commercial → Shop floor, Front of house, Back of house, Reception, Workspace, Whole unit), Start (radio: ASAP · 1–3 months · 3–6 months · Just exploring).
3. **Scope & budget**: Services needed (checkboxes: Design, Photoreal 3D, FF&E, Build; only offered services), Budget (existing `budgets` bands, optional, helper "helps us advise honestly").
4. **Your details**: Name, Email, Phone (optional), Preferred contact (Phone / Email), Message (optional now; keep the existing min length only when filled), Photos or plans (optional, up to 5 files, 10 MB each, JPG/PNG/PDF), consent line, **review of answers** with Edit links, **Send enquiry**.

Progress list `01 Project · 02 Space · 03 Scope & budget · 04 Your details` (`<ol>`, `aria-current="step"`). Back link + "Your answers are saved on this device" + Continue. Aside (sticky ≥ 900px, below the form on mobile): "What happens next" (three steps using `site.replyPromise`) + phone + email.

### 8.2 Behaviour

- **Progressive enhancement**: server-render all four fieldsets inside one `<form>` that posts to `/api/enquire` and works without JS (all steps visible, one Send button). The client wizard hides inactive steps after hydration.
- Validate per step on Continue using the **shared rules in `src/lib/enquiry.ts`** (extend them; do not fork). Show inline errors and an error summary at the top of the step; focus the summary.
- Persist answers in `sessionStorage` (never files); clear on success.
- Prefill from query parameters: `type` (service key or project type), `scope` (`design | design-3d | design-build`), `ref` (project slug). Keep accepting the existing `?type=` values.
- Browser Back moves to the previous step (`history.pushState` per step with `?step=n`), without losing data.

### 8.3 Backend changes (`/api/enquire`, `src/lib/enquiry.ts`)

- Extend the `Enquiry` type and validation with: `projectKind`, `propertyType`, `areas[]`, `start`, `services[]`, `preferredContact`, `ref`, `entryPage`. Make `message` optional. Keep the honeypot, control-character checks, length limits, rate limiting and the Resend integration exactly as they are.
- **Uploads**: accept `multipart/form-data` as well as the current format. Validate count, size and MIME type (`image/jpeg`, `image/png`, `application/pdf`) on the server, and attach them to the Resend email. If attachments make the request exceed the platform limit (Vercel ~4.5 MB body), don't build a storage service: cap total upload size at 4 MB, explain the limit in the helper text, and tell the person they can email larger files. Mark a `TODO` suggesting Vercel Blob if the studio wants larger files later.
- The studio email lists every answer in a readable order plus entry page and project reference. Subject: `New enquiry: {projectKind} · {location || "location not given"}`.
- Redirect / navigate to `/enquire/thank-you?name=<first name>` (first name only, URL-encoded; no other personal data in the URL). Update `tests/e2e/form.spec.ts` and `api.spec.ts` accordingly.

### 8.4 Analytics

Add **Vercel Web Analytics** (`@vercel/analytics`, cookieless) as the only new dependency, loaded in `layout.tsx` only in production. Track custom events (no personal data): `cta_click {location, page}`, `enquiry_start {entry, type}`, `enquiry_step {step}`, `enquiry_submitted {projectKind, services, budget}`, `project_open {slug, source}`, `filter_use {filter}`. `next.config.ts` sets a strict Content-Security-Policy: keep it. Vercel Web Analytics loads from the same origin (`/_vercel/insights`), so it should not need CSP changes; if it does, allow only what it needs and explain why in the PR. If the project isn't on a Vercel plan that supports custom events, keep the calls behind a tiny `track()` helper that no-ops, and say so in the PR.

---

## 9. Assets

Available in `docs/redesign/assets/` (copy what's needed into `src/assets/` with descriptive kebab-case names; never hotlink):

| Source | Use | Status label |
| --- | --- | --- |
| Logo | Already in repo as `logo-lockup.png` / `logo-mark.png`; keep | — |
| `renders/living.jpg` | Home hero, related work tile "Drawing Room" | 3D visualisation |
| `renders/bedroom.jpg` | Interior Design card and service hero | 3D visualisation |
| `renders/retail.jpg` | Retail & Commercial card | 3D visualisation |
| `renders/axo.jpg` | 3D card, mega menu feature | 3D visualisation |
| `renders/kitchen.jpg` | Design & Build card; "Marble Kitchen" tile | 3D visualisation |
| `renders/restaurant.jpg` | 3D feature on Home, Studio wide image (same as existing `hero-bar-dining.jpg`; reuse that file) | 3D visualisation |
| `portfolio-photos/boutique.jpg`, `techstore.jpg`, `office.jpg`, `reception.jpg`, `bedroom-refurb.jpg`, `bedroom2.jpg` | Completed projects (some already in `src/assets/work/`; don't duplicate) | Completed (confirm with client) |
| existing `src/assets/work/hostel-*.jpg` | Hostel coffee bar / corridor bar projects | 3D visualisation |

Rules: every image has descriptive alt text in data; renders are labelled "3D visualisation" in the tag **and** the meta/status text; no text over photographs; aspect-ratio boxes on every image; `sizes` set per layout (cards `(min-width: 900px) 25vw, (min-width: 600px) 50vw, 100vw`; work grid `(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw`; wide tiles double); hero `priority`; everything else lazy; AVIF + WebP via `next.config.ts` `images.formats`. Confirm the existing image config before changing it.

If a file listed here is not in the repo or reachable, don't fabricate one: use an existing asset and leave a `TODO(assets)`.

---

## 10. Work plan (one commit per task, PR per phase)

**Phase 0: baseline**
0.1 Inspection report (section 1). 0.2 Finish any P0 fix that isn't done (visible images, image sizes/LCP, Journal hidden, 44px targets, single site URL with noindex until launch). Tests green.

**Phase 1: foundation**
1.1 Type scale, spacing, containers, breakpoint additions, cream-band aliases (no colour changes).
1.2 Buttons, links, eyebrow, numerals, tags, chips, fields, choice cards.
1.3 Header (desktop bar, condense/hide), mega menu, mobile menu.
1.4 Footer, mobile action bar, breadcrumbs, ConsultationBand.
1.5 Data model changes (`site.ts`, `services.ts`, `projects.ts`, new `content.ts`), with the three new services (`offered` flags) and TODOs.

**Phase 2: pages**
2.1 Home. 2.2 Services hub. 2.3 Service template + three new service routes. 2.4 Work index, filters, tile, lightbox panel. 2.5 Case study. 2.6 Studio. 2.7 Privacy, Accessibility, 404. 2.8 Journal hidden/restyled. 2.9 Sitemap and metadata for new routes.

**Phase 3: enquiry**
3.1 Schema and API extension (+ uploads) with tests. 3.2 Wizard UI, persistence, prefill, history. 3.3 Thank-you. 3.4 Analytics events.

**Phase 4: motion, polish, QA**
4.1 Motion per section 7. 4.2 Accessibility pass. 4.3 Performance pass. 4.4 Full QA checklist (section 11) and the content checklist (section 12) in the final PR description.

---

## 11. Quality assurance (all must pass before the final PR)

**Automated**
- `npm run lint` and `npm run build` clean (no new warnings).
- All existing Playwright specs pass, updated only where this redesign intentionally changes behaviour (say which and why in the PR).
- New specs: `mega-menu.spec.ts` (open/close, Esc, focus return), `action-bar.spec.ts` (visible on mobile, hidden on /enquire and when menu/lightbox open), `services-hub.spec.ts` (only offered services listed; finder links prefill scope), `enquiry-wizard.spec.ts` (step validation, persistence across reload, back button, prefill from `?type`/`?scope`/`?ref`, no-JS single form posts successfully, upload limits), `filters.spec.ts` (URL state, counts, live region, legacy filter values), `slots.spec.ts` (testimonial, price, accreditation, founders sections absent when data empty, present when data added).
- axe (WCAG 2.2 AA) zero violations on every route **and** with the mega menu open, mobile menu open, lightbox open and each enquiry step with errors shown.
- Tap-target spec extended to new components (≥ 44×44px).
- Motion spec: with `reducedMotion: 'reduce'` no transition longer than 1ms; with JS disabled every image and heading is visible.

**Manual / visual** at 360, 390, 768, 1024, 1280 and 1440px in Chrome, Safari (iOS and macOS) and Firefox:
- Pages match the design PDF (spacing, type sizes, crops, states). List any deliberate deviations.
- No horizontal scroll (except the filter row on mobile), no layout shift on load, no overlapping sticky elements, safe-area respected on iPhone.
- Keyboard-only run: header → mega menu → page → lightbox → enquiry submit.
- VoiceOver (iOS) run of the enquiry.
- 200% and 400% zoom.

**Performance** (Lighthouse mobile on the preview deployment, 3 runs, median): Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100 (SEO may show noindex warnings on previews; that's expected). LCP < 2.5s, CLS < 0.05, TBT < 150ms. First-load JS per route < 120 KB gzipped. No image > 200 KB above the fold on mobile.

**SEO**: unique title and description per route; canonical from `NEXT_PUBLIC_SITE_URL`; noindex on non-production; sitemap lists all offered service pages and published projects only; JSON-LD validates (Service, FAQPage, BreadcrumbList, LocalBusiness, CreativeWork).

**Regression**: an enquiry submitted on the preview arrives in the studio inbox with every field and any attachments; honeypot submissions are dropped; rate limiting still works.

---

## 12. Content checklist to include in the final PR

List what the studio must still supply, with the file and line where each lives (`git grep "TODO(client)"`):

- Confirmed services and trades (`offered` flags); new-build and building-services decision.
- "From £X" figures per service (optional).
- Reply-time promise wording.
- Testimonials (with permission), founders' bios and portraits, accreditations/insurance logos.
- Street address and postcode, final business email, social profiles.
- Project facts (location, year, status, client permission) and more photos per completed project; confirmation the residential photos are the studio's own and the hostel renders may be shown.
- Wording of the Quartz London relationship.
- Privacy and accessibility statement copy.

---

## 13. Definition of done

- Every page and state in **Final Website Design.pdf** is implemented, responsive and accessible.
- Colour tokens are byte-for-byte unchanged.
- All existing functionality works; all tests pass; new tests cover new behaviour.
- No placeholder content is visible on any route.
- PRs describe what changed, screenshots at 390 and 1440 for every page, test results, Lighthouse scores, deviations from the design and the content checklist.
