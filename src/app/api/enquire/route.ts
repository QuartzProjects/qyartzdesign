import { NextResponse, type NextRequest } from "next/server";

import {
  HONEYPOT_FIELD,
  enquiryAsText,
  enquirySubject,
  normaliseEnquiry,
  validateEnquiry,
  type Enquiry,
} from "@/lib/enquiry";

/**
 * Receives enquiry form submissions.
 *
 * - JSON requests (the scripted form) get JSON answers.
 * - Plain form posts (visitors without JavaScript) get a 303 redirect to a page
 *   that explains the outcome, so the form works everywhere.
 *
 * Delivery is by email through Resend when RESEND_API_KEY and ENQUIRY_TO_EMAIL
 * are set (see the README). Without them the API still validates, and answers
 * `delivered: false` so the browser hands the enquiry to the visitor's email app
 * instead of pretending it was sent. `delivered: true` is only ever sent after
 * Resend has accepted the email.
 */

/** Resend's send-email endpoint. RESEND_API_URL exists only so tests can stand in a fake Resend. */
const RESEND_API_URL = process.env.RESEND_API_URL || "https://api.resend.com/emails";

const MAX_BODY_BYTES = 20_000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = Number(process.env.ENQUIRY_RATE_LIMIT ?? 5);
const hits = new Map<string, number[]>();

type Outcome =
  | { kind: "sent" }
  | { kind: "not-configured" }
  | { kind: "invalid"; errors: Record<string, string> }
  | { kind: "error"; status: number; code: string; message: string; retryAfter?: number };

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** Best-effort, per-instance limiter: enough to blunt a burst of spam. */
function rateLimit(ip: string): number | null {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [key, stamps] of hits) {
      if (stamps.every((t) => now - t > RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    hits.set(ip, recent);
    return Math.ceil((RATE_WINDOW_MS - (now - recent[0]!)) / 1000);
  }
  recent.push(now);
  hits.set(ip, recent);
  return null;
}

async function deliver(enquiry: Enquiry): Promise<Outcome> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  if (!apiKey || !to) return { kind: "not-configured" };

  const from = process.env.ENQUIRY_FROM_EMAIL || "Quartz Projects website <onboarding@resend.dev>";
  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: to.split(",").map((s) => s.trim()).filter(Boolean),
        reply_to: enquiry.email,
        subject: enquirySubject(enquiry),
        text: enquiryAsText(enquiry),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("Enquiry delivery failed", res.status, await res.text().catch(() => ""));
      return {
        kind: "error",
        status: 502,
        code: "delivery_failed",
        message: "We couldn't send your enquiry just now.",
      };
    }
    return { kind: "sent" };
  } catch (error) {
    console.error("Enquiry delivery error", error);
    return {
      kind: "error",
      status: 502,
      code: "delivery_failed",
      message: "We couldn't send your enquiry just now.",
    };
  }
}

async function handle(req: NextRequest, isForm: boolean): Promise<Outcome> {
  // Only accept posts made from this site's own pages.
  const origin = req.headers.get("origin");
  if (origin && origin !== "null") {
    let sameOrigin = false;
    try {
      sameOrigin = new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
    } catch {
      sameOrigin = false;
    }
    if (!sameOrigin) return { kind: "error", status: 403, code: "forbidden", message: "Cross-site submissions are not accepted." };
  }

  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) {
    return { kind: "error", status: 413, code: "too_large", message: "That enquiry is too long to send." };
  }

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return { kind: "error", status: 400, code: "bad_request", message: "We couldn't read that request." };
  }
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return { kind: "error", status: 413, code: "too_large", message: "That enquiry is too long to send." };
  }

  let data: Record<string, unknown>;
  if (isForm) {
    data = Object.fromEntries(new URLSearchParams(raw));
  } else {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
      data = parsed as Record<string, unknown>;
    } catch {
      return { kind: "error", status: 400, code: "bad_request", message: "We couldn't read that request." };
    }
  }

  // A filled-in honeypot means a bot: answer as if all went well, send nothing.
  const trap = data[HONEYPOT_FIELD];
  if (typeof trap === "string" && trap.trim() !== "") return { kind: "sent" };

  const retryAfter = rateLimit(clientIp(req));
  if (retryAfter !== null) {
    return {
      kind: "error",
      status: 429,
      code: "rate_limited",
      message: "You've sent several enquiries in a short time. Please wait a few minutes and try again.",
      retryAfter,
    };
  }

  const enquiry = normaliseEnquiry(data);
  const errors = validateEnquiry(enquiry);
  if (Object.keys(errors).length > 0) return { kind: "invalid", errors: errors as Record<string, string> };

  return deliver(enquiry);
}

export async function POST(req: NextRequest) {
  const type = (req.headers.get("content-type") ?? "").toLowerCase();
  const isForm = type.startsWith("application/x-www-form-urlencoded");
  const isJson = type.startsWith("application/json");

  if (!isForm && !isJson) {
    return NextResponse.json(
      { ok: false, code: "unsupported_media_type", message: "Send the enquiry as JSON or a form post." },
      { status: 415 },
    );
  }

  const outcome = await handle(req, isForm);
  const noStore = { "Cache-Control": "no-store" };

  if (isForm) {
    const target =
      outcome.kind === "sent"
        ? "/enquire/thank-you"
        : outcome.kind === "not-configured"
          ? "/enquire?status=offline"
          : outcome.kind === "invalid"
            ? "/enquire?status=invalid"
            : `/enquire?status=${outcome.code === "rate_limited" ? "limited" : "failed"}`;
    // A relative Location keeps the visitor on whichever domain they posted from.
    return new NextResponse(null, { status: 303, headers: { ...noStore, Location: target } });
  }

  switch (outcome.kind) {
    case "sent":
      return NextResponse.json({ ok: true, delivered: true }, { headers: noStore });
    case "not-configured":
      return NextResponse.json({ ok: true, delivered: false }, { headers: noStore });
    case "invalid":
      return NextResponse.json(
        { ok: false, code: "invalid", message: "Please check the highlighted fields.", errors: outcome.errors },
        { status: 422, headers: noStore },
      );
    case "error":
      return NextResponse.json(
        { ok: false, code: outcome.code, message: outcome.message },
        {
          status: outcome.status,
          headers: outcome.retryAfter ? { ...noStore, "Retry-After": String(outcome.retryAfter) } : noStore,
        },
      );
  }
}
