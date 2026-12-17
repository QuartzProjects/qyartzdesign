import { expect, test, type Page } from "@playwright/test";

import { servicePaths, trackErrors, waitForHydration } from "./helpers";

const header = (page: Page) => page.locator(".site-header");
const state = (page: Page) => header(page).evaluate((el) => ({ ...(el as HTMLElement).dataset }));

async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
}

async function open(page: Page, path: string) {
  await page.goto(path);
  await waitForHydration(page);
}

/** Scrolls past the point where the header condenses, then on down: it should slide away. */
async function scrollDown(page: Page, to = 700) {
  await scrollTo(page, 200);
  await expect.poll(async () => (await state(page)).condensed).toBe("true");
  await scrollTo(page, to);
}

test.describe("Services mega menu", () => {
  test("is a disclosure, not an ARIA menu, and lists Design and Build", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    const toggle = nav.locator("summary", { hasText: "Services" });
    await expect(toggle).toHaveAttribute("aria-controls", "services-menu");
    await expect(page.locator("[role=menu], [role=menuitem]")).toHaveCount(0);

    await toggle.click();
    const panel = page.locator("#services-menu");
    await expect(panel.getByText("Design", { exact: true })).toBeVisible();
    await expect(panel.getByText("Build", { exact: true })).toBeVisible();
    const hrefs = await panel.locator(".mega__link").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(hrefs.toSorted()).toEqual(servicePaths.toSorted());
    await expect(panel.getByRole("link", { name: /All services/ })).toBeVisible();
    await expect(panel.getByText("Not sure where to start?")).toBeVisible();
    await panel.getByRole("link", { name: /Book a consultation/ }).click();
    await expect(page).toHaveURL(/\/enquire$/);
    await expect(panel).toBeHidden();
  });

  test("the panel spans the header and sits right under it", async ({ page }) => {
    await page.goto("/studio");
    await page.locator(".nav-services__toggle").click();
    const panel = (await page.locator("#services-menu").boundingBox())!;
    const bar = (await page.locator(".site-header__bar").boundingBox())!;
    expect(panel.x).toBe(0);
    expect(Math.round(panel.width)).toBe(Math.round(bar.width));
    expect(Math.round(panel.y)).toBe(Math.round(bar.y + bar.height));
  });

  test("opens on hover after a pause, and not when the pointer only passes over", async ({ page }) => {
    await open(page, "/studio");
    const toggle = page.locator(".nav-services__toggle");
    const panel = page.locator("#services-menu");

    // Passing over: in and straight out again, within one task so the test can't be slower than
    // the 150ms pause (real mouse moves can be, on a busy machine).
    // Each move is the out/over pair a browser sends (React reads enter and leave from them).
    await toggle.evaluate((summary) => {
      const main = document.querySelector("main")!;
      const move = (from: Element, to: Element) => {
        const init = { bubbles: true, pointerType: "mouse", isPrimary: true };
        from.dispatchEvent(new PointerEvent("pointerout", { ...init, relatedTarget: to }));
        to.dispatchEvent(new PointerEvent("pointerover", { ...init, relatedTarget: from }));
      };
      move(main, summary);
      move(summary, main);
    });
    await page.waitForTimeout(400);
    await expect(panel).toBeHidden();

    // Resting on it opens the menu; moving into the panel keeps it open; leaving closes it.
    await toggle.hover();
    await expect(panel).toBeVisible();
    await panel.locator(".mega__link").first().hover();
    await page.waitForTimeout(400);
    await expect(panel).toBeVisible();
    await page.mouse.move(8, 890);
    await expect(panel).toBeHidden();
  });

  test("closes when focus leaves it, and Escape returns focus to Services", async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, "/studio");
    const toggle = page.locator(".nav-services__toggle");
    const panel = page.locator("#services-menu");

    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(panel).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(panel.locator(".mega__link").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();

    await page.keyboard.press("Space");
    await expect(panel).toBeVisible();
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Work", exact: true }).focus();
    await expect(panel).toBeHidden();
    expect(errors).toEqual([]);
  });
});

test.describe("header on scroll", () => {
  test("condenses after 80px, hides scrolling down, returns on any scroll up, without moving the page", async ({
    page,
  }) => {
    await open(page, "/");
    const mainTop = await page.locator("#main").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const bar = page.locator(".site-header__bar");
    expect(Math.round((await bar.boundingBox())!.height)).toBe(104);
    expect(await state(page)).toEqual({ condensed: "false", hidden: "false" });

    await scrollTo(page, 60);
    await expect.poll(() => state(page)).toEqual({ condensed: "false", hidden: "false" });

    await scrollTo(page, 100);
    await expect.poll(() => state(page)).toEqual({ condensed: "true", hidden: "false" });
    await expect.poll(async () => Math.round((await bar.boundingBox())!.height)).toBe(72);

    await scrollTo(page, 600);
    await expect.poll(() => state(page)).toEqual({ condensed: "true", hidden: "true" });
    await expect(bar).not.toBeInViewport();

    await scrollTo(page, 560);
    await expect.poll(() => state(page)).toEqual({ condensed: "true", hidden: "false" });
    await expect(bar).toBeInViewport();

    // The header's room in the page never changes, so nothing below it moves.
    expect(await page.locator("#main").evaluate((el) => el.getBoundingClientRect().top + window.scrollY)).toBe(mainTop);

    await scrollTo(page, 0);
    await expect.poll(() => state(page)).toEqual({ condensed: "false", hidden: "false" });
  });

  test("stays while the Services menu is open", async ({ page }) => {
    await open(page, "/");
    await page.locator(".nav-services__toggle").click();
    await scrollDown(page);
    await page.waitForTimeout(200);
    expect((await state(page)).hidden).toBe("false");
    await expect(page.locator("#services-menu")).toBeVisible();
  });

  test("stays while someone is typing in a form", async ({ page }) => {
    await open(page, "/enquire");
    await page.getByLabel("Name").fill("Ada");
    await scrollDown(page, 600);
    await page.waitForTimeout(200);
    expect((await state(page)).hidden).toBe("false");

    // Once focus leaves the field, scrolling down hides it again.
    await page.locator("#main").focus();
    await scrollTo(page, 700);
    await expect.poll(async () => (await state(page)).hidden).toBe("true");
  });

  test("comes back when a keyboard user tabs into it", async ({ page }) => {
    await open(page, "/studio");
    await scrollDown(page);
    await expect.poll(async () => (await state(page)).hidden).toBe("true");
    await page.locator(".nav-services__toggle").focus();
    await expect.poll(async () => (await state(page)).hidden).toBe("false");
    await expect(page.locator(".site-header__bar")).toBeInViewport();
  });

  test("shows the full logo at the top and the mark once condensed", async ({ page }) => {
    await open(page, "/");
    const lockup = page.locator(".site-header__bar .brand__lockup");
    const mark = page.locator(".site-header__bar .brand__mark");
    await expect(lockup).toBeVisible();
    await expect(mark).toBeHidden();
    await scrollTo(page, 100);
    await expect(mark).toBeVisible();
    await expect(lockup).toBeHidden();
    expect(Math.round((await page.locator(".site-header__bar .brand").boundingBox())!.height)).toBe(40);
  });

  test("condenses and hides on phones too @mobile", async ({ page }) => {
    await open(page, "/");
    const bar = page.locator(".site-header__bar");
    expect(Math.round((await bar.boundingBox())!.height)).toBe(76);
    await scrollTo(page, 100);
    await expect.poll(async () => Math.round((await bar.boundingBox())!.height)).toBe(64);
    await scrollTo(page, 600);
    await expect.poll(async () => (await state(page)).hidden).toBe("true");
    await scrollTo(page, 590);
    await expect.poll(async () => (await state(page)).hidden).toBe("false");
  });
});

test.describe("header without JavaScript", () => {
  test("Services opens natively and the logo is the full lockup", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/");
    await page.locator("summary", { hasText: "Services" }).click();
    await expect(page.locator("#services-menu .mega__link")).toHaveCount(servicePaths.length);
    await expect(page.locator(".site-header__bar .brand__lockup")).toBeVisible();
    await context.close();
  });

  test("on a phone, Menu leads to the footer's links @mobile", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto("/studio");
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    const menu = page.getByRole("link", { name: "Menu" });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("href", "#site-footer");
    await menu.click();
    await expect(page.locator("#site-footer")).toBeInViewport();
    await context.close();
  });
});
