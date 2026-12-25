#!/usr/bin/env node
/**
 * Automated Open Graph & Twitter Card verification across all HRSJM content modules.
 * Usage:
 *   node scripts/verify-og-previews.mjs [baseUrl]
 * Example:
 *   node scripts/verify-og-previews.mjs http://127.0.0.1:3001
 *   node scripts/verify-og-previews.mjs https://hrsjm.org
 */

const BASE_URL = (process.argv[2] || "http://127.0.0.1:3001").replace(/\/+$/, "");

const CRAWLERS = {
  Twitterbot: "Twitterbot/1.0",
  WhatsApp: "WhatsApp/2.23.20.0",
  Facebook: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  LinkedIn: "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
};

const MODULES = [
  {
    name: "Petitions",
    path: "/petitions/complaint-seeking-strict-legal-action-against-humiliation-of-tribal-women-balaghat-mp-471-hrsjm-dec-2026",
  },
  {
    name: "Events",
    path: "/events/8ff7aa3b-278c-4af0-acc8-6e572405a5b5",
  },
  {
    name: "News",
    path: "/news/relief-support-provided-to-flood-affected-families",
  },
  {
    name: "Blogs",
    path: "/blog/constitution-day-2026",
  },
  {
    name: "Know Your Rights",
    path: "/rights/womens-rights",
  },
  {
    name: "What HRSJM Does",
    path: "/what-hrsjm-does",
  },
  {
    name: "Success Stories",
    path: "/success-stories",
  },
  {
    name: "Whistleblower Desk",
    path: "/whistleblower-desk",
  },
];

const REQUIRED_META = [
  "og:title",
  "og:description",
  "og:image",
  "og:image:secure_url",
  "og:image:width",
  "og:image:height",
  "og:url",
  "og:type",
  "twitter:card",
  "twitter:title",
  "twitter:description",
  "twitter:image",
];

function extractHeadMeta(html) {
  const headEnd = html.indexOf("</head>");
  const head = headEnd > 0 ? html.slice(0, headEnd) : html;
  const tags = {};
  const metaRegex = /<meta\s+([^>]+?)\/?>/gi;
  let m;
  while ((m = metaRegex.exec(head)) !== null) {
    const attrs = m[1];
    const keyMatch = attrs.match(/(?:property|name)=["']([^"']+)["']/i);
    const valMatch = attrs.match(/content=["']([^"']*)["']/i);
    if (keyMatch && valMatch) {
      tags[keyMatch[1]] = valMatch[1];
    }
  }
  return { headLen: headEnd, tags };
}

function toTestableImageUrl(imageUrl) {
  if (BASE_URL.startsWith("http://127.0.0.1") || BASE_URL.startsWith("http://localhost")) {
    return imageUrl.replace(/^https?:\/\/hrsjm\.org/i, BASE_URL);
  }
  return imageUrl;
}

async function main() {
  let failures = 0;
  console.log(`Verifying OG & Twitter metadata against: ${BASE_URL}\n`);

  // Check robots.txt
  const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
  const robotsTxt = await robotsRes.text();
  if (robotsRes.status !== 200 || !robotsTxt.includes("Allow: /")) {
    console.error(`FAIL [robots.txt]: status=${robotsRes.status}`);
    failures++;
  } else {
    console.log(`PASS [robots.txt]: HTTP 200`);
  }

  for (const mod of MODULES) {
    const pageUrl = `${BASE_URL}${mod.path}`;
    console.log(`\n=== ${mod.name}: ${mod.path} ===`);

    for (const [crawlerName, ua] of Object.entries(CRAWLERS)) {
      try {
        const res = await fetch(pageUrl, {
          headers: { "User-Agent": ua },
          redirect: "follow",
        });
        if (res.status !== 200) {
          console.error(`  FAIL [${crawlerName}]: page HTTP ${res.status}`);
          failures++;
          continue;
        }
        const html = await res.text();
        const { headLen, tags } = extractHeadMeta(html);
        if (headLen <= 0) {
          console.error(`  FAIL [${crawlerName}]: missing </head>`);
          failures++;
          continue;
        }

        const missing = REQUIRED_META.filter((k) => !tags[k]);
        if (missing.length > 0) {
          console.error(`  FAIL [${crawlerName}]: missing in <head>: ${missing.join(", ")}`);
          failures++;
          continue;
        }

        if (tags["og:image"].endsWith("/logo.png") || tags["twitter:image"].endsWith("/logo.png")) {
          console.error(`  FAIL [${crawlerName}]: image fell back to /logo.png (${tags["og:image"]})`);
          failures++;
          continue;
        }

        const imgUrl = toTestableImageUrl(tags["og:image"]);
        const imgRes = await fetch(imgUrl, {
          headers: { "User-Agent": ua },
          redirect: "follow",
        });
        const ct = (imgRes.headers.get("content-type") || "").toLowerCase();
        const buf = await imgRes.arrayBuffer();

        if (imgRes.status !== 200 || !ct.startsWith("image/") || buf.byteLength === 0) {
          console.error(
            `  FAIL [${crawlerName}]: image ${imgUrl} -> HTTP ${imgRes.status}, Content-Type=${ct}, bytes=${buf.byteLength}`
          );
          failures++;
          continue;
        }

        console.log(
          `  PASS [${crawlerName}]: <head> OK | image=${tags["og:image"]} (${imgRes.status}, ${ct}, ${buf.byteLength} bytes)`
        );
      } catch (err) {
        console.error(`  FAIL [${crawlerName}]: ${err.message}`);
        failures++;
      }
    }
  }

  console.log(`\nSummary: ${failures === 0 ? "ALL PASSED" : `${failures} FAILURE(S)`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
