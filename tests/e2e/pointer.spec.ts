import { expect, test, type Page } from "@playwright/test";

import { trackErrors, waitForHydration } from "./helpers";

/**
 * The interaction playbook's pointer effects (PointerEffects.tsx, pointer.css): a custom
 * cursor, magnetic calls to action and lit card borders, for a mouse with motion allowed
 * only. Touch screens, keyboard use and reduced motion keep the browser's own behaviour.
 */

const cursorState = (page: Page) =>
  page.evaluate(() => {
    const cursor = document.querySelector<HTMLElement>(".cursor")!;
    return {
      fx: document.documentElement.classList.contains("has-pointer-fx"),
      shown: document.documentElement.classList.contains("has-cursor"),
      open: cursor.matches(":popover-open"),
      state: cursor.dataset.state,
      label: cursor.querySelector(".cursor__label")!.textContent,
    };
  });

/** Moves a real mouse onto the middle of an element, in a few steps like a hand would. */
async function pointAt(page: Page, selector: string) {
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
}

test.describe("pointer effects, with a mouse and motion allowed", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the cursor follows the mouse and changes over links, pictures and fields", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await waitForHydration(page);
    await page.mouse.move(700, 400, { steps: 3 });
    await expect.poll(() => cursorState(page)).toMatchObject({ fx: true, shown: true, open: true });
    // The system pointer is hidden while the custom one is shown...
    expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).toBe("none");

    await pointAt(page, '.site-header .nav-link[href="/work"]');
    await expect.poll(async () => (await cursorState(page)).state).toBe("link");

    await pointAt(page, ".tile__link");
    await expect.poll(() => cursorState(page)).toMatchObject({ state: "view", label: "View" });

    await page.mouse.down();
    await expect(page.locator(".cursor")).toHaveAttribute("data-pressed", "true");
    await page.mouse.up();
    await expect(page.locator(".cursor")).not.toHaveAttribute("data-pressed");

    // ...but text fields keep the normal text cursor.
    await page.goto("/enquire");
    await waitForHydration(page);
    await page.mouse.move(600, 300, { steps: 2 });
    await pointAt(page, "#main .input");
    await expect.poll(async () => (await cursorState(page)).state).toBe("text");
    expect(await page.locator("#main .input").first().evaluate((el) => getComputedStyle(el).cursor)).not.toBe("none");
    expect(errors).toEqual([]);
  });

  test("the cursor stays above the lightbox and never blocks a click", async ({ page }) => {
    await page.goto("/work");
    await waitForHydration(page);
    await pointAt(page, ".tile__link");
    await page.locator(".tile__link").first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.mouse.move(600, 450, { steps: 3 });
    await expect.poll(() => cursorState(page)).toMatchObject({ shown: true, open: true });
    await expect(page.locator(".cursor")).toHaveCSS("pointer-events", "none");
    // A click lands on what's under the cursor, not the cursor.
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
  });

  test("calls to action lean towards a nearby pointer and settle back", async ({ page }) => {
    await page.goto("/");
    await waitForHydration(page);
    const button = page.locator(".hero [data-magnetic].button");
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width + 60, box.y + box.height / 2);
    await page.mouse.move(box.x + box.width + 10, box.y + box.height / 2, { steps: 5 });
    await expect.poll(() => button.evaluate((el) => el.style.translate)).toMatch(/^\d/);
    const [x, y] = (await button.evaluate((el) => el.style.translate)).split(" ").map(parseFloat);
    expect(x).toBeGreaterThan(0);
    expect(x).toBeLessThanOrEqual(5);
    expect(Math.abs(y ?? 0)).toBeLessThanOrEqual(4);
    await page.mouse.move(box.x + box.width + 300, box.y + 300, { steps: 3 });
    await expect.poll(() => button.evaluate((el) => el.style.translate)).toBe("");
  });

  test("nav links: the current page has a dot, and hovering one quiets the rest", async ({ page }) => {
    await page.goto("/work");
    await waitForHydration(page);
    const current = page.locator('.site-header .nav-link[aria-current="page"]');
    await expect(current).toHaveText(/Work/i);
    expect(await current.evaluate((el) => getComputedStyle(el, "::before").scale)).toBe("1");
    await pointAt(page, '.site-header .nav-link[href="/studio"]');
    await expect(current).toHaveCSS("opacity", "0.6");
    await expect(page.locator('.site-header .nav-link[href="/studio"]')).toHaveCSS("opacity", "1");
  });
});

test.describe("pointer effects stay off", () => {
  test("with reduced motion: no custom cursor, no pull", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await waitForHydration(page);
    const button = page.locator(".hero [data-magnetic].button");
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width + 10, box.y + box.height / 2, { steps: 4 });
    await page.waitForTimeout(300);
    expect(await cursorState(page)).toMatchObject({ fx: false, shown: false, open: false });
    expect(await button.evaluate((el) => el.style.translate)).toBe("");
    expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).not.toBe("none");
  });

  test("on a touch screen: no custom cursor @mobile", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await waitForHydration(page);
    await page.touchscreen.tap(200, 400);
    await page.waitForTimeout(300);
    expect(await cursorState(page)).toMatchObject({ fx: false, shown: false, open: false });
  });
});

test.describe("page polish", () => {
  test("an open FAQ answer shows a cross; closed ones a plus", async ({ page }) => {
    await page.goto("/interior-design");
    const items = page.locator(".faq__item");
    await expect(items.first()).toHaveAttribute("open", "");
    await expect(items.first().locator(".faq__icon")).toHaveCSS("rotate", "45deg");
    await expect(items.nth(1).locator(".faq__icon")).toHaveCSS("rotate", "none");
  });

  test("the footer email link also copies the address, and says so", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await waitForHydration(page);
    const email = page.locator(".site-footer__email a");
    await expect(email).toHaveAttribute("href", /^mailto:/);
    // Keep the test browser from following mailto:, as a mail app would take over.
    await email.evaluate((a) => a.addEventListener("click", (event) => event.preventDefault()));
    await email.click();
    const toast = page.getByRole("status").filter({ hasText: "Email address copied" });
    await expect(toast).toBeVisible();
    const address = (await email.getAttribute("href"))!.replace("mailto:", "");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
    await expect(toast).toBeHidden({ timeout: 4000 });
  });

  test("Back to top returns to the top of the page", async ({ page }) => {
    await page.goto("/studio");
    await page.locator(".back-to-top").scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
    await page.locator(".back-to-top").click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page).toHaveURL(/#top$/);
  });

  test("a delivered enquiry draws a check mark over the thanks", async ({ page }) => {
    await page.route("**/api/enquire", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, delivered: true }) }),
    );
    await page.goto("/enquire");
    await page.getByLabel("Name").fill("Ada Lovelace");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByRole("radio", { name: "Interior Design" }).check();
    await page.getByLabel("About your project").fill("We'd like to redesign our ground floor: kitchen, dining and a snug.");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.locator(".form-done .done-check")).toBeVisible();
    await expect(page.locator(".form-done")).toBeFocused();
  });
});
