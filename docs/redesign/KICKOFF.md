# Kick-off prompt for Claude Code

Paste this into a new Claude Code session on the `QuartzProjects/qyartzdesign` repository.

---

You are implementing the approved "Evening, refined" redesign of the Quartz Projects website (designbyquartz.com).

Everything you need is in `docs/redesign/`:

- `Claude Implementation Prompt.md` is your brief. Read all of it before doing anything; it is the source of truth.
- `Final Website Design.pdf` is the visual spec (every page, desktop and mobile, components and states).
- `UX-UI Design Explanation.pdf` explains why each decision was made.
- `reference-prototype/*.html` is an HTML/CSS reference of every page (visual reference, not code to copy).
- `assets/` holds the renders and project photos; `earlier-p0-fixes.md` lists the earlier fixes to check.

How to work:

1. Start with section 1 of the brief: inspect the codebase, run `npm ci`, `npm run lint`, `npm run build` and `npm run test:e2e`, and record what already passes or fails. Make no edits until you have posted those findings and a file-by-file plan.
2. Create a branch from the default branch named `redesign/evening-refined`. Never push to the production branch.
3. Work through the phases in section 10 in order, starting with Phase 0. One small commit per numbered task; lint and build before each commit; run the relevant Playwright specs after each phase; open a pull request at the end of each phase.
4. Non-negotiable client decisions:
   - Keep the current colour palette exactly. No new hex values.
   - Headings use Bodoni Moda; body text stays Jost.
   - Location wording is only "Based in London, working throughout the UK". No regions or area lists anywhere, including metadata and JSON-LD.
   - No placeholder testimonials, prices, accreditations or Journal posts. Hide those slots until real content exists.
   - Keep the enquiry backend, CSP, SEO setup, lightbox behaviour and existing tests working.
5. If something in the brief conflicts with the code, or a change would remove working functionality, stop and explain before going further.

Begin now with section 1.
