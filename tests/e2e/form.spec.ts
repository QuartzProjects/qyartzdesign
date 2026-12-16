import { expect, test, type Page } from "@playwright/test";

import { enquirySubject, normaliseEnquiry } from "../../src/lib/enquiry";
import { isolateIp, trackErrors } from "./helpers";

async function fillValid(page: Page, overrides: Partial<Record<string, string>> = {}) {
  const v = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    phone: "07700 900123",
    location: "Richmond, London",
    message: "We'd like to redesign our ground floor: kitchen, dining and a snug.",
    ...overrides,
  };
  await page.getByLabel("Name").fill(v.name);
  await page.getByLabel("Email").fill(v.email);
  await page.getByLabel("Phone").fill(v.phone);
  await page.getByLabel("Location").fill(v.location);
  await page.getByRole("radio", { name: "Interior Design" }).check();
  await page.getByLabel("Budget").selectOption("75k-150k");
  await page.getByLabel("About your project").fill(v.message);
}

test.describe("enquiry form", () => {
  test.beforeEach(async ({ page }) => {
    await isolateIp(page);
  });

  test("empty submit: summary lists each problem, focus moves to it, links jump to fields", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/enquire");
    await page.getByRole("button", { name: "Send enquiry" }).click();

    const summary = page.getByRole("alert").filter({ hasText: "things to fix" });
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    await expect(summary).toContainText("There are 4 things to fix");
    await expect(summary.getByRole("listitem")).toHaveCount(4);

    for (const label of ["Name", "Email", "About your project"]) {
      await expect(page.getByLabel(label)).toHaveAttribute("aria-invalid", "true");
    }
    // Error text is announced with the field.
    const describedBy = await page.getByLabel("Email").getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    await expect(page.locator(`[id="${describedBy}"]`)).toContainText("email address");

    await summary.getByRole("link", { name: /^Email/ }).click();
    await expect(page.getByLabel("Email")).toBeFocused();
    await summary.getByRole("link", { name: /^Project type/ }).click();
    await expect(page.getByRole("radio", { name: "Interior Design" })).toBeFocused();
    expect(errors).toEqual([]);
  });

  test("errors appear on blur, update while typing, and clear once fixed", async ({ page }) => {
    await page.goto("/enquire");
    const email = page.getByLabel("Email");

    // Tabbing through an empty field doesn't nag.
    await page.getByLabel("Name").focus();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Name")).not.toHaveAttribute("aria-invalid", "true");

    await email.fill("not-an-email");
    await email.blur();
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Please enter a valid email address")).toBeVisible();
    await email.fill("ada@example.com");
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Please enter a valid email address")).toHaveCount(0);

    const phone = page.getByLabel("Phone");
    await phone.fill("call me maybe");
    await phone.blur();
    await expect(phone).toHaveAttribute("aria-invalid", "true");
    await phone.fill("");
    await expect(phone).not.toHaveAttribute("aria-invalid", "true");

    const msg = page.getByLabel("About your project");
    await msg.fill("short");
    await msg.blur();
    await expect(page.getByText("at least 10 characters")).toBeVisible();
  });

  test("valid enquiry without a mail provider hands off to the email app, pre-filled", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/enquire");
    await fillValid(page);
    const [response] = await Promise.all([
      page.waitForResponse("**/api/enquire"),
      page.getByRole("button", { name: "Send enquiry" }).click(),
    ]);
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ok: true, delivered: false });

    const done = page.getByRole("status").filter({ hasText: "One last step" });
    await expect(done).toBeVisible();
    await expect(done).toBeFocused();
    await expect(done).toContainText("Thank you, Ada.");

    const mailto = await page.getByRole("link", { name: "Open in your email app" }).getAttribute("href");
    expect(mailto).toMatch(/^mailto:hello@designbyquartz\.com\?subject=/);
    const url = new URL(mailto!);
    expect(url.searchParams.get("subject")).toBe("Project enquiry: Interior Design (Ada Lovelace)");
    const body = url.searchParams.get("body")!;
    for (const part of ["Name: Ada Lovelace", "Email: ada@example.com", "Phone: 07700 900123", "Location: Richmond, London", "Budget: £75k – £150k", "ground floor"]) {
      expect(body).toContain(part);
    }

    // Editing goes back to the filled-in form.
    await page.getByRole("button", { name: "Edit your enquiry" }).click();
    await expect(page.getByLabel("Name")).toHaveValue("Ada Lovelace");
    expect(errors).toEqual([]);
  });

  test("copy-to-clipboard fallback", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/enquire");
    await fillValid(page);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await page.getByRole("button", { name: "Copy your enquiry" }).click();
    await expect(page.getByText("Copied to your clipboard.")).toBeVisible();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain("Name: Ada Lovelace");
  });

  test("delivered enquiry shows thanks; 'send another' resets the form", async ({ page }) => {
    await page.route("**/api/enquire", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, delivered: true }) }),
    );
    await page.goto("/enquire");
    await fillValid(page);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    const done = page.getByRole("status").filter({ hasText: "Thank you, Ada." });
    await expect(done).toBeVisible();
    await expect(done).toBeFocused();
    await page.getByRole("button", { name: "Send another enquiry" }).click();
    await expect(page.getByLabel("Name")).toHaveValue("");
    await expect(page.getByLabel("Name")).toBeFocused();
  });

  for (const scenario of [
    { name: "server error", status: 502, body: { ok: false, code: "delivery_failed", message: "We couldn't send your enquiry just now." }, expectText: "couldn't send" },
    { name: "rate limited", status: 429, body: { ok: false, code: "rate_limited", message: "You've sent several enquiries in a short time." }, expectText: "several enquiries" },
    { name: "non-JSON failure", status: 500, raw: "<html>oops</html>", expectText: "Something went wrong" },
  ] as const) {
    test(`failure (${scenario.name}) keeps the details and offers email instead`, async ({ page }) => {
      await page.route("**/api/enquire", (route) =>
        route.fulfill({
          status: scenario.status,
          contentType: "raw" in scenario ? "text/html" : "application/json",
          body: "raw" in scenario ? scenario.raw : JSON.stringify(scenario.body),
        }),
      );
      await page.goto("/enquire");
      await fillValid(page);
      await page.getByRole("button", { name: "Send enquiry" }).click();
      const alert = page.getByRole("alert").filter({ hasText: "hasn't been sent" });
      await expect(alert).toBeVisible();
      await expect(alert).toBeFocused();
      await expect(alert).toContainText(scenario.expectText);
      await expect(alert.getByRole("link", { name: "send it by email" })).toHaveAttribute("href", /^mailto:/);
      await expect(page.getByLabel("Name")).toHaveValue("Ada Lovelace");
      await expect(page.getByRole("button", { name: "Send enquiry" })).toBeEnabled();
    });
  }

  test("network failure is explained, and a retry succeeds", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/enquire", (route) => {
      calls += 1;
      return calls === 1
        ? route.abort("internetdisconnected")
        : route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, delivered: true }) });
    });
    await page.goto("/enquire");
    await fillValid(page);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.locator(".form-alert").first()).toContainText("couldn't reach our server");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.getByRole("status")).toContainText("Thank you, Ada.");
    expect(calls).toBe(2);
  });

  test("double clicks and Enter-mashing send exactly one request", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/enquire", async (route) => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 800));
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, delivered: true }) });
    });
    await page.goto("/enquire");
    await fillValid(page);
    const button = page.getByRole("button", { name: "Send enquiry" });
    await button.dblclick();
    await page.getByLabel("Name").press("Enter").catch(() => {});
    await expect(page.getByRole("button", { name: /Sending/ })).toBeDisabled().catch(() => {});
    await expect(page.getByRole("status")).toContainText("Thank you");
    expect(calls).toBe(1);
  });

  test("server-side validation errors are shown against the fields", async ({ page }) => {
    await page.route("**/api/enquire", (route) =>
      route.fulfill({
        status: 422,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, code: "invalid", errors: { email: "That email address bounced." } }),
      }),
    );
    await page.goto("/enquire");
    await fillValid(page);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.locator(".form-alert").first()).toContainText("That email address bounced.");
    await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  });

  test("hostile and unusual input is treated as plain text", async ({ page }) => {
    let dialogs = 0;
    page.on("dialog", (d) => {
      dialogs += 1;
      return d.dismiss();
    });
    await page.goto("/enquire");
    const payload = `<img src=x onerror=alert(1)><script>alert(2)</script>"'\`; DROP TABLE enquiries;--`;
    await fillValid(page, {
      name: "Zoë O’Brien-Şahin 李小龍 👩🏽‍🎨",
      message: `${payload}\nمرحبا بكم — שלום — emoji 🏠✨\n\n\twith tabs and blank lines`,
    });
    const [response] = await Promise.all([
      page.waitForResponse("**/api/enquire"),
      page.getByRole("button", { name: "Send enquiry" }).click(),
    ]);
    expect(response.status()).toBe(200);
    await expect(page.getByRole("status")).toContainText("Thank you, Zoë.");
    const body = new URL((await page.getByRole("link", { name: "Open in your email app" }).getAttribute("href"))!).searchParams.get("body")!;
    expect(body).toContain("<script>alert(2)</script>");
    expect(body).toContain("👩🏽‍🎨");
    expect(dialogs).toBe(0);
    expect(await page.locator("img[src='x']").count()).toBe(0);
  });

  test("header-injection attempts are neutralised or rejected", async ({ request }) => {
    // Line breaks in single-line fields collapse to spaces before anything else sees them...
    const clean = normaliseEnquiry({ name: "Eve\r\nBcc: victim@example.com", location: "A\nB" });
    expect(clean.name).toBe("Eve Bcc: victim@example.com");
    expect(clean.location).toBe("A B");
    expect(enquirySubject({ ...clean, projectType: "3d-design" })).not.toMatch(/[\r\n]/);

    // ...and other control characters are refused outright.
    const res = await request.post("/api/enquire", {
      headers: { "x-forwarded-for": "10.200.0.1" },
      data: {
        name: "Eve\u0007\u001b[31m",
        email: "eve@example.com\r\nBcc: x@example.com",
        projectType: "3d-design",
        message: "Hello there,\u0000 this is long enough.",
      },
    });
    expect(res.status()).toBe(422);
    const { errors } = await res.json();
    expect(Object.keys(errors).toSorted()).toEqual(["email", "message", "name"]);
  });

  test("message counter tracks length and flags messages that are too long", async ({ page }) => {
    await page.goto("/enquire");
    const msg = page.getByLabel("About your project");
    await msg.fill("Twelve chars");
    await expect(page.getByText("12 / 5,000")).toBeVisible();
    await msg.fill("x".repeat(5001));
    await expect(page.getByText("5,001 / 5,000")).toBeVisible();
    await msg.blur();
    await expect(page.getByText("Please keep your message under 5,000 characters.")).toBeVisible();
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.locator(".form-alert").first()).toContainText("About your project");
  });

  test("whitespace-only answers don't count", async ({ page }) => {
    await page.goto("/enquire");
    await page.getByLabel("Name").fill("     ");
    await page.getByLabel("Email").fill("   ");
    await page.getByLabel("About your project").fill("            \n\n       ");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.locator(".form-alert").first()).toContainText("There are 4 things to fix");
  });

  test("project type can be preselected from the URL, and bad values are ignored", async ({ page }) => {
    await page.goto("/enquire?type=3d-design");
    await expect(page.getByRole("radio", { name: "3D Design" })).toBeChecked();
    await page.goto("/enquire?type=<script>");
    for (const name of ["Interior Design", "Retail & Commercial", "3D Design", "Not sure yet"]) {
      await expect(page.getByRole("radio", { name })).not.toBeChecked();
    }
    await page.goto("/enquire?type=a&type=b&status=nonsense");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Begin your project");
  });

  test("keyboard-only completion works", async ({ page }) => {
    await page.goto("/enquire");
    await page.getByLabel("Name").focus();
    await page.keyboard.type("Grace Hopper");
    await page.keyboard.press("Tab");
    await page.keyboard.type("grace@example.com");
    await page.keyboard.press("Tab"); // phone
    await page.keyboard.press("Tab"); // location
    await page.keyboard.press("Tab"); // project type radios
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Retail & Commercial" })).toBeChecked();
    await page.keyboard.press("Tab"); // budget
    await page.keyboard.press("Tab"); // message
    await page.keyboard.type("A new shop fit-out on the high street.");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Send enquiry" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toContainText("Thank you, Grace.");
  });

  test("autocomplete hints are set for fast filling", async ({ page }) => {
    await page.goto("/enquire");
    await expect(page.getByLabel("Name")).toHaveAttribute("autocomplete", "name");
    await expect(page.getByLabel("Email")).toHaveAttribute("autocomplete", "email");
    await expect(page.getByLabel("Email")).toHaveAttribute("type", "email");
    await expect(page.getByLabel("Phone")).toHaveAttribute("autocomplete", "tel");
    await expect(page.getByLabel("Phone")).toHaveAttribute("type", "tel");
    // 16px inputs stop iOS from zooming the page on focus.
    const size = await page.getByLabel("Name").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(16);
  });
});

test.describe("enquiry form without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("page renders fully and the form posts natively", async ({ page }) => {
    await isolateIp(page);
    await page.goto("/enquire");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Browser validation still guards required fields when scripts are off.
    await expect(page.getByLabel("Name")).toHaveAttribute("required", "");
    await fillValid(page);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page).toHaveURL(/\/enquire\?status=offline$/);
    await expect(page.locator(".form-alert").first()).toContainText("hello@designbyquartz.com");
  });

  test("content is visible on every page", async ({ page }) => {
    await page.goto("/");
    for (const sel of [".service", ".work-card", ".cta-band__inner", "#work-heading"]) {
      const opacity = await page.locator(sel).first().evaluate((el) => getComputedStyle(el).opacity);
      expect(opacity, sel).toBe("1");
    }
  });
});
