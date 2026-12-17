# Prompt 1: P0 fixes (paste first)

Fix only the items below on the Quartz Projects site. Keep the dark brown, gold and serif look, the copy and the layout exactly as they are. Commit after each item, and run the build and lint before each commit.

1. Black project cards. On narrow screens the Selected Work and More Work cards show as black boxes because of the reveal animation. Images must be visible by default (opacity 1) and must not depend on hover. Any animation runs once, starts early, and is skipped when JS is off or prefers-reduced-motion is on.
2. Image weight and LCP. Mobile LCP is about 7s, and cards request w=3840 on phones. Fix srcset and sizes. Set priority/preload on the hero only, with no blur or fade on it. Lazy-load everything below the fold and reserve aspect-ratio boxes. Target: mobile LCP under 2.5s.
3. Journal. Remove it from the nav, the footer and the sitemap until real posts exist. Don't write placeholder posts.
4. Sticky Enquire. Add a slim header that reappears on scroll-up, plus a mobile bottom bar with Enquire and Call. Give it a translucent dark background and a hairline gold border.
5. One site URL. Canonicals, the sitemap, robots, OG tags and JSON-LD should all read the site URL from a single NEXT_PUBLIC_SITE_URL env var. If it isn't set, fall back to the current deploy URL. Don't hardcode any domain. While the var is unset, add noindex, because the site isn't launched yet. At launch, setting the var is the only change needed.
6. Tap targets. Every link and button must be at least 44px tall. The footer credit link is currently 19px.

Check at 390, 768, 1024 and 1440px. Report pass or fail for each:
- No black cards on first load, after scrolling, or after going back.
- No oversized images downloaded on mobile.
- The Journal is gone.
- Enquire can be reached from anywhere on the page.
- Changing NEXT_PUBLIC_SITE_URL updates every canonical and sitemap URL, and the pages stay noindexed while it's unset.
- Nothing else changed.

---

# Prompt 2: Services and portfolio (after the price is agreed)

Extend the Quartz site without changing its visual style. Keep all colours in the one CSS variables file. Don't add scroll-jacking. Mobile first. No heavy dependencies.

1. Services hub at /services. Lead with a headline promise ("Design to build, one accountable team"). Add a "Where does your project start?" finder: Design only / Design + 3D / Design & build. Then list numbered service groups:
   - Design: Interior design; Retail & commercial design (including shop design); 3D design & renders; FF&E specification (furniture, fixtures, lighting).
   - Build, Residential: Extensions; Loft conversions; Kitchens & bathrooms; Full refurbishment.
   - Build, Commercial: Retail fit-out / shopfitting; Office fit-out; Restaurant, café & hospitality fit-out; Commercial construction; Building services.
   Put every service in one data file (services.ts) with an `offered: boolean` flag. New build and each building trade start as `offered: false` with a TODO saying the client must confirm them.
2. One page per service at /services/[slug], built from the same template. Sections: Who it's for; What's included (a step-by-step inclusions list); Our process (Listen, Design, Visualise, Build, Handover); Indicative budget ("from £X", taken from data, shown only if set); 2–3 related projects; FAQ; Enquire CTA. Each page gets a unique title and meta description, plus Service and FAQ schema. Link the homepage service cards and the nav to these pages.
3. Portfolio at /work. Show a grid with filters: All / Residential / Retail & Commercial / 3D. Clicking a tile opens an accessible lightbox with swipe and arrow keys, Esc to close, focus trapped, the blurb and the scope. Update the URL to /work/[slug]. Keep the existing project pages as the no-JS and SEO fallback. Add the 3D renders as projects.
4. Trust. Add a slot for accreditations and insurance logos, and one for testimonials. Both read from data and are hidden while empty. Expand the JSON-LD to LocalBusiness with address and sameAs, and leave TODOs where the data is missing.
5. Enquiry form. Make the project-type options match the service list. Keep the budget bands.

Finish with a list of everything the client still needs to supply: confirmed services and trades, "from" prices, address, accreditations, testimonials and photos.
