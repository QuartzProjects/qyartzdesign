import { expect, test } from "@playwright/test";

import { uniqueIp } from "./helpers";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  projectType: "interior-design",
  message: "A kitchen and dining room redesign, please.",
};

test.describe("enquiry API", () => {
  test("accepts a valid JSON enquiry", async ({ request }) => {
    const res = await request.post("/api/enquire", { headers: { "x-forwarded-for": uniqueIp() }, data: valid });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ok: true, delivered: false });
    expect(res.headers()["cache-control"]).toContain("no-store");
  });

  test("rejects other methods", async ({ request }) => {
    for (const method of ["GET", "PUT", "DELETE", "PATCH"] as const) {
      const res = await request.fetch("/api/enquire", { method });
      expect(res.status(), method).toBe(405);
    }
  });

  test("rejects unsupported content types", async ({ request }) => {
    for (const type of ["text/plain", "multipart/form-data; boundary=x", "application/xml", ""]) {
      const res = await request.post("/api/enquire", { headers: { "content-type": type, "x-forwarded-for": uniqueIp() }, data: "name=x" });
      expect(res.status(), type || "(none)").toBe(415);
    }
  });

  test("rejects malformed and non-object JSON", async ({ request }) => {
    for (const body of ["{", "null", "[]", "42", '"text"', "{\"name\": }", "\u0000"]) {
      const res = await request.post("/api/enquire", {
        headers: { "content-type": "application/json", "x-forwarded-for": uniqueIp() },
        data: body,
      });
      expect(res.status(), body).toBe(400);
    }
  });

  test("rejects oversized bodies", async ({ request }) => {
    const res = await request.post("/api/enquire", {
      headers: { "x-forwarded-for": uniqueIp() },
      data: { ...valid, message: "x".repeat(50_000) },
    });
    expect(res.status()).toBe(413);
  });

  test("rejects posts from other websites", async ({ request }) => {
    const res = await request.post("/api/enquire", {
      headers: { origin: "https://evil.example", "x-forwarded-for": uniqueIp() },
      data: valid,
    });
    expect(res.status()).toBe(403);
  });

  test("validates every field server-side", async ({ request }) => {
    const res = await request.post("/api/enquire", {
      headers: { "x-forwarded-for": uniqueIp() },
      data: { name: 42, email: "nope", phone: "abc", projectType: "castle", budget: "a million", message: "hi", location: "x".repeat(500), extra: "ignored" },
    });
    expect(res.status()).toBe(422);
    const json = await res.json();
    expect(Object.keys(json.errors).toSorted()).toEqual(["budget", "email", "location", "message", "name", "phone", "projectType"]);
  });

  test("honeypot submissions look successful but are dropped", async ({ request }) => {
    const res = await request.post("/api/enquire", {
      headers: { "x-forwarded-for": uniqueIp() },
      data: { ...valid, company_website: "http://spam.example" },
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).delivered).toBe(true);
  });

  test("rate-limits bursts from one address, but not other visitors", async ({ request }) => {
    const ip = uniqueIp();
    const statuses: number[] = [];
    for (let i = 0; i < 8; i++) {
      const res = await request.post("/api/enquire", { headers: { "x-forwarded-for": ip }, data: valid });
      statuses.push(res.status());
      if (res.status() === 429) {
        expect(Number(res.headers()["retry-after"])).toBeGreaterThan(0);
        expect((await res.json()).code).toBe("rate_limited");
      }
    }
    expect(statuses.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
    expect(statuses.slice(5)).toEqual([429, 429, 429]);

    const other = await request.post("/api/enquire", { headers: { "x-forwarded-for": uniqueIp() }, data: valid });
    expect(other.status()).toBe(200);
  });

  test("plain form posts get redirects instead of JSON", async ({ request }) => {
    const form = { ...valid };
    const ok = await request.post("/api/enquire", { headers: { "x-forwarded-for": uniqueIp() }, form, maxRedirects: 0 });
    expect(ok.status()).toBe(303);
    expect(ok.headers()["location"]).toBe("/enquire?status=offline");

    const bad = await request.post("/api/enquire", { headers: { "x-forwarded-for": uniqueIp() }, form: { name: "" }, maxRedirects: 0 });
    expect(bad.status()).toBe(303);
    expect(bad.headers()["location"]).toBe("/enquire?status=invalid");

    const bot = await request.post("/api/enquire", {
      headers: { "x-forwarded-for": uniqueIp() },
      form: { ...form, company_website: "x" },
      maxRedirects: 0,
    });
    expect(bot.headers()["location"]).toBe("/enquire/thank-you");
  });

  test("survives a concurrent burst of mixed requests", async ({ request }) => {
    const jobs = Array.from({ length: 60 }, (_, i) => {
      const ip = uniqueIp();
      if (i % 3 === 0) return request.post("/api/enquire", { headers: { "x-forwarded-for": ip }, data: valid });
      if (i % 3 === 1) return request.post("/api/enquire", { headers: { "x-forwarded-for": ip }, data: { name: "" } });
      return request.post("/api/enquire", { headers: { "content-type": "application/json", "x-forwarded-for": ip }, data: "{bad" });
    });
    const results = await Promise.all(jobs);
    results.forEach((res, i) => expect(res.status(), `request ${i}`).toBe([200, 422, 400][i % 3]));
  });
});
