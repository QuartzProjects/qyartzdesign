import { spawn, type ChildProcess } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";

import { expect, test } from "@playwright/test";

import { HONEYPOT_FIELD, enquiryAsText, enquirySubject, normaliseEnquiry } from "../../src/lib/enquiry";
import { fillEnquiry, trackErrors, validEnquiry } from "./helpers";

/**
 * Proves the enquiry form really delivers. The rest of the suite runs without email
 * set up; here a second copy of the built site runs with Resend configured, pointed
 * (through RESEND_API_URL) at a stand-in that records exactly what Resend would receive.
 */

type Email = { from: string; to: string[]; reply_to: string; subject: string; text: string };
type Received = { authorization?: string; email: Email };

const KEY = "re_test_0123456789";
const TO = ["studio@example.com", "owner@example.com"];
const FROM = "Quartz Projects website <website@designbyquartz.com>";

const received: Received[] = [];
let resendStatus = 200;
let resend: Server;
let site: ChildProcess;
let base = "";

const expected = normaliseEnquiry({ ...validEnquiry, projectType: "interior-design", budget: "75k-150k" });

async function freePort(): Promise<number> {
  const probe = createServer();
  await new Promise<void>((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const { port } = probe.address() as AddressInfo;
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  resend = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk: Buffer) => (body += chunk.toString()));
    req.on("end", () => {
      if (req.method !== "POST" || req.url !== "/emails") {
        res.writeHead(404).end();
        return;
      }
      received.push({ authorization: req.headers.authorization, email: JSON.parse(body) as Email });
      res.writeHead(resendStatus, { "Content-Type": "application/json" });
      res.end(JSON.stringify(resendStatus === 200 ? { id: `email_${received.length}` } : { message: "Service unavailable" }));
    });
  });
  await new Promise<void>((resolve) => resend.listen(0, "127.0.0.1", resolve));
  const resendUrl = `http://127.0.0.1:${(resend.address() as AddressInfo).port}/emails`;

  const port = await freePort();
  base = `http://localhost:${port}`;
  site = spawn(process.execPath, [path.join("node_modules", "next", "dist", "bin", "next"), "start", "-p", String(port)], {
    env: {
      ...process.env,
      RESEND_API_KEY: KEY,
      ENQUIRY_TO_EMAIL: TO.join(", "),
      ENQUIRY_FROM_EMAIL: FROM,
      RESEND_API_URL: resendUrl,
      ENQUIRY_RATE_LIMIT: "100",
    },
    stdio: "ignore",
    detached: true,
  });
  for (let i = 0; i < 150; i++) {
    try {
      if ((await fetch(`${base}/enquire`)).ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("The site with email configured did not start");
});

test.afterAll(async () => {
  if (site?.pid) process.kill(-site.pid, "SIGTERM");
  await new Promise((resolve) => resend?.close(resolve));
});

test.beforeEach(() => {
  received.length = 0;
  resendStatus = 200;
});

test.describe("enquiry delivery", () => {
  test("the form emails the studio, then shows that it was sent", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${base}/enquire`);
    await fillEnquiry(page);
    const [response] = await Promise.all([
      page.waitForResponse("**/api/enquire"),
      page.getByRole("button", { name: "Send enquiry" }).click(),
    ]);
    expect(await response.json()).toEqual({ ok: true, delivered: true });

    // Success state: announced, focused, and clear about what happens next.
    const done = page.getByRole("status").filter({ hasText: "Enquiry sent" });
    await expect(done).toBeVisible();
    await expect(done).toBeFocused();
    await expect(done.getByRole("heading", { name: "Thank you, Ada." })).toBeVisible();
    await expect(done).toContainText("Your enquiry is with the studio");
    await expect(page.getByRole("button", { name: "Send enquiry" })).toHaveCount(0);

    // Exactly one email, with everything the studio needs to reply.
    expect(received).toHaveLength(1);
    const [{ authorization, email }] = received as [Received];
    expect(authorization).toBe(`Bearer ${KEY}`);
    expect(email.from).toBe(FROM);
    expect(email.to).toEqual(TO);
    expect(email.reply_to).toBe(validEnquiry.email);
    expect(email.subject).toBe(enquirySubject(expected));
    expect(email.text).toBe(enquiryAsText(expected));
    expect(email.text).toContain("Budget: £75k – £150k");
    expect(errors).toEqual([]);

    // "Send another enquiry" starts again with an empty form.
    await page.getByRole("button", { name: "Send another enquiry" }).click();
    await expect(page.getByLabel("Name")).toHaveValue("");
    await expect(page.getByLabel("Name")).toBeFocused();
  });

  test("without JavaScript the form post is emailed and lands on the thank-you page", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${base}/enquire`);
    await fillEnquiry(page);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page).toHaveURL(`${base}/enquire/thank-you`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(received).toHaveLength(1);
    expect(received[0]!.email.subject).toBe(enquirySubject(expected));
    await context.close();
  });

  test("if Resend refuses the email, the visitor is told and can still send it", async ({ page, request }) => {
    resendStatus = 503;
    await page.goto(`${base}/enquire`);
    await fillEnquiry(page);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    const alert = page.getByRole("alert").filter({ hasText: "hasn't been sent" });
    await expect(alert).toBeVisible();
    await expect(alert).toBeFocused();
    await expect(alert.getByRole("link", { name: "send it by email" })).toHaveAttribute("href", /^mailto:hello@designbyquartz\.com\?subject=/);
    // Nothing typed is lost.
    await expect(page.getByLabel("About your project")).toHaveValue(validEnquiry.message);

    const api = await request.post(`${base}/api/enquire`, {
      headers: { Origin: base },
      data: { ...validEnquiry, projectType: "interior-design" },
    });
    expect(api.status()).toBe(502);
    expect(await api.json()).toMatchObject({ ok: false, code: "delivery_failed" });

    // Once Resend is back, trying again works.
    resendStatus = 200;
    received.length = 0;
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.getByRole("heading", { name: "Thank you, Ada." })).toBeVisible();
    expect(received).toHaveLength(1);
  });

  test("spam caught by the honeypot is never emailed", async ({ request }) => {
    const res = await request.post(`${base}/api/enquire`, {
      headers: { Origin: base },
      data: { ...validEnquiry, projectType: "interior-design", [HONEYPOT_FIELD]: "https://spam.example" },
    });
    expect(await res.json()).toMatchObject({ ok: true });
    expect(received).toHaveLength(0);
  });
});
