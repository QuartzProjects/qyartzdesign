import type { Page } from "@playwright/test";

export const servicePaths = [
  "/interior-design",
  "/retail-commercial",
  "/3d-design",
  "/ffe-specification",
  "/residential-build",
  "/commercial-fit-out",
];

/**
 * The suite normally runs against a local build, which behaves like a preview: drafts
 * show and nothing is indexed. `npm run test:e2e:production` builds as the live site
 * and sets SITE_MODE=production to check that side instead.
 */
export const productionMode = process.env.SITE_MODE === "production";

/**
 * `npm run test:e2e:journal` builds with the placeholder posts in content/journal/_drafts
 * (as drafts) to test the article template. Normal builds have no posts: the Journal is hidden.
 */
export const journalMode = process.env.SITE_MODE === "journal";

/** The placeholder posts, newest first, built only in journal mode. */
export const journalPosts = [
  "/journal/see-it-before-you-build-it",
  "/journal/updating-a-london-period-home",
  "/journal/planning-a-shop-fit-out-in-london",
];

/**
 * Shown on previews and local builds, but noindex and left out of the sitemap. With only
 * drafts to list, the Journal index is left out of the sitemap too.
 */
export const draftRoutes = journalMode ? ["/journal", ...journalPosts] : [];

/** Where canonical links, the sitemap and share cards should point. */
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://designbyquartz.com").replace(/\/$/, "");

const allRoutes = [
  "/",
  "/services",
  ...servicePaths,
  "/studio",
  ...draftRoutes,
  "/enquire",
  "/enquire/thank-you",
  "/work",
  "/work/boutique-fit-out",
  "/work/tech-accessories-store",
  "/work/period-office",
  "/work/residential-refurbishment",
  "/work/hostel-coffee-bar",
  "/work/hostel-corridor-bar",
  "/work/courtyard-garden",
  "/work/open-plan-living",
  "/work/the-apartment",
  "/work/terrace-garden",
  "/work/the-majlis",
  "/work/the-main-suite",
  "/work/bathrooms",
  "/privacy",
  "/accessibility",
];

/** Every page this build serves: drafts are not built for the live site. */
export const routes = productionMode ? allRoutes.filter((r) => !draftRoutes.includes(r)) : allRoutes;

export const viewports = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 414, height: 896 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
];

let ipCounter = 0;
/** Each test gets its own client IP so the enquiry rate limiter never couples tests. */
export function uniqueIp() {
  ipCounter += 1;
  return `10.${(process.pid % 250) + 1}.${Math.floor(ipCounter / 250) % 250}.${(ipCounter % 250) + 1}`;
}

export async function isolateIp(page: Page) {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": uniqueIp() });
}

/** Collects console errors and uncaught exceptions for a page. */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
}

export const validEnquiry = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  phone: "07700 900123",
  location: "Richmond, London",
  message: "We'd like to redesign our ground floor: kitchen, dining and a snug.",
};

/** Fills the enquiry form with a valid Interior Design enquiry (budget £75k – £150k). */
export async function fillEnquiry(page: Page, overrides: Partial<typeof validEnquiry> = {}) {
  const v = { ...validEnquiry, ...overrides };
  await page.getByLabel("Name").fill(v.name);
  await page.getByLabel("Email").fill(v.email);
  await page.getByLabel("Phone").fill(v.phone);
  await page.getByLabel("Location").fill(v.location);
  await page.getByRole("radio", { name: "Interior Design" }).check();
  await page.getByLabel("Budget").selectOption("75k-150k");
  await page.getByLabel("About your project").fill(v.message);
}

/**
 * Resolves once React has hydrated the header, so scroll and hover handlers are attached.
 * (The server HTML works on its own; tests of scripted behaviour must not race it.)
 */
export async function waitForHydration(page: Page) {
  await page.waitForFunction(() => {
    const header = document.querySelector(".site-header");
    return !!header && Object.keys(header).some((key) => key.startsWith("__reactFiber"));
  });
}
