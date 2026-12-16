#!/usr/bin/env node
/**
 * Load test: hammers a running instance with concurrent page, image and API
 * traffic, then reports throughput, latency percentiles and any failures.
 *
 *   node scripts/load-test.mjs [baseUrl] [seconds] [concurrency]
 *   node scripts/load-test.mjs http://localhost:3000 20 50
 */

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const seconds = Number(process.argv[3] ?? 20);
const concurrency = Number(process.argv[4] ?? 50);

const pages = [
  "/",
  "/studio",
  "/journal",
  "/enquire",
  "/enquire?type=3d-design",
  "/work/boutique-fit-out",
  "/work/tech-accessories-store",
  "/work/period-office",
  "/work/residential-refurbishment",
  "/sitemap.xml",
  "/robots.txt",
  "/does-not-exist",
];

async function discoverAssets() {
  const html = await (await fetch(`${base}/`)).text();
  const images = [...html.matchAll(/(\/_next\/image\?[^"\s]+?)(?:\s|")/g)].map((m) => m[1].replace(/&amp;/g, "&"));
  const statics = [...html.matchAll(/"(\/_next\/static\/[^"]+\.(?:css|js|woff2))"/g)].map((m) => m[1]);
  return [...new Set([...images.slice(0, 12), ...statics.slice(0, 12)])];
}

const enquiry = (i) => ({
  name: `Load Tester ${i}`,
  email: `load${i}@example.com`,
  projectType: "interior-design",
  message: "Concurrent enquiry submitted by the load test script.",
});

function pct(sorted, p) {
  if (sorted.length === 0) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

const stats = new Map();
function record(kind, ms, status, ok) {
  const s = stats.get(kind) ?? { lat: [], statuses: {}, failures: 0 };
  s.lat.push(ms);
  s.statuses[status] = (s.statuses[status] ?? 0) + 1;
  if (!ok) s.failures += 1;
  stats.set(kind, s);
}

async function hit(kind, url, init, expect) {
  const t0 = performance.now();
  try {
    const res = await fetch(url, { redirect: "manual", ...init });
    await res.arrayBuffer();
    record(kind, performance.now() - t0, res.status, expect(res.status));
  } catch (error) {
    record(kind, performance.now() - t0, `ERR ${error.cause?.code ?? error.name}`, false);
  }
}

async function main() {
  const assets = await discoverAssets();
  console.log(`Load test → ${base} for ${seconds}s at concurrency ${concurrency} (${assets.length} assets discovered)`);
  const deadline = Date.now() + seconds * 1000;
  let n = 0;

  async function worker(id) {
    while (Date.now() < deadline) {
      n += 1;
      const roll = n % 10;
      if (roll < 6) {
        const path = pages[n % pages.length];
        await hit("page", `${base}${path}`, {}, (s) => s === (path === "/does-not-exist" ? 404 : 200));
      } else if (roll < 9) {
        await hit("asset", `${base}${assets[n % assets.length]}`, { headers: { Accept: "image/avif,image/webp,*/*" } }, (s) => s === 200);
      } else {
        // Each worker posts as its own visitor; the 6th+ post from one visitor
        // inside ten minutes should be refused with 429.
        await hit(
          "api",
          `${base}/api/enquire`,
          {
            method: "POST",
            headers: { "content-type": "application/json", "x-forwarded-for": `172.16.${id}.1` },
            body: JSON.stringify(enquiry(n)),
          },
          (s) => s === 200 || s === 429,
        );
      }
    }
  }

  const started = performance.now();
  await Promise.all(Array.from({ length: concurrency }, (_, i) => worker(i)));
  const elapsed = (performance.now() - started) / 1000;

  let total = 0;
  let failures = 0;
  console.log("\nkind    requests   rps     p50ms   p95ms   p99ms   max ms  statuses");
  for (const [kind, s] of stats) {
    const sorted = [...s.lat].toSorted((a, b) => a - b);
    total += sorted.length;
    failures += s.failures;
    console.log(
      `${kind.padEnd(7)} ${String(sorted.length).padStart(8)} ${(sorted.length / elapsed).toFixed(1).padStart(7)} ${pct(sorted, 50).toFixed(0).padStart(7)} ${pct(sorted, 95).toFixed(0).padStart(7)} ${pct(sorted, 99).toFixed(0).padStart(7)} ${sorted.at(-1).toFixed(0).padStart(8)}  ${JSON.stringify(s.statuses)}`,
    );
  }
  console.log(`\n${total} requests in ${elapsed.toFixed(1)}s (${(total / elapsed).toFixed(0)} req/s), ${failures} unexpected responses`);
  process.exitCode = failures > 0 ? 1 : 0;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
