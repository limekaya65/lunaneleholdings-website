// Builds the static pages in ./public from the content in ./site. No dependencies.
// Usage: node site/build.mjs          (writes files)
//        node site/build.mjs --check  (fails if ./public is out of date; used in CI)
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { page } from "./layout.mjs";
import { SITE, SUBDOMAINS, EMAILS, TOPIC_ROUTES, SOURCE_ROUTES, DEFAULT_ROUTE, COMPANY_ROUTES, GENERAL_ROUTES } from "./data.mjs";
import group from "./pages-group.mjs";
import subs from "./pages-subs.mjs";
import products from "./pages-products.mjs";
import gov from "./pages-gov.mjs";
import misc from "./pages-misc.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const CHECK = process.argv.includes("--check");
export const PAGES = [...group, ...subs, ...products, ...gov, ...misc];

const outputs = new Map();
const emit = (rel, content) => outputs.set(rel, content);

const seen = new Set();
for (const p of PAGES) {
  if (seen.has(p.path)) throw new Error(`Duplicate page path ${p.path}`);
  seen.add(p.path);
  if (!p.description || p.description.length < 50) throw new Error(`Description too short on ${p.path}`);
  const html = page({ ...p, body: p.body() });
  emit(p.path.endsWith(".html") ? p.path.slice(1) : join(p.path.slice(1), "index.html"), html);
}

// Sitemap: indexable pages only (noindex pages and the 404 page are left out).
const urls = PAGES.filter((p) => !p.noindex && p.sitemap !== false).map((p) => p.path);
urls.push("/security");
emit("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE.origin}${u}</loc><lastmod>${SITE.updated}</lastmod></url>`).join("\n")}\n</urlset>\n`);

// Robots: keep restricted and internal systems out of search indexes.
emit("robots.txt", `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /app/\nDisallow: /products/*?\n\nSitemap: ${SITE.origin}/sitemap.xml\n`);

// RFC 9116 security.txt
emit(".well-known/security.txt", `Contact: mailto:security@lunaneleholdings.com\nExpires: 2027-12-10T00:00:00.000Z\nPreferred-Languages: en\nCanonical: ${SITE.origin}/.well-known/security.txt\nPolicy: ${SITE.origin}/report/security/\n`);

// Subdomain routing table for the Worker (kept in one place with the content).
emit("../site/subdomains.json", JSON.stringify(Object.fromEntries(SUBDOMAINS.map(([sub, path, , state]) => [sub, { path, restricted: state === "restricted" }])), null, 2) + "\n");

// Departmental routing table for the Worker's enquiry API (same source as the email directory).
const mailboxes = Object.fromEntries(EMAILS.map((e) => [e.local, { dept: e.dept, verified: e.verified, confidential: Boolean(e.confidential), register: !e.legacy }]));
for (const [, local] of TOPIC_ROUTES) if (!mailboxes[local]) throw new Error(`Route to unknown mailbox ${local}`);
for (const local of [...Object.values(SOURCE_ROUTES), ...Object.values(COMPANY_ROUTES), ...GENERAL_ROUTES, DEFAULT_ROUTE]) if (!mailboxes[local]) throw new Error(`Route to unknown mailbox ${local}`);
for (const local of [...TOPIC_ROUTES.map((r) => r[1]), ...Object.values(SOURCE_ROUTES), ...Object.values(COMPANY_ROUTES)]) if (mailboxes[local].confidential) throw new Error(`Enquiries must never route to confidential ${local}`);
emit("../site/routing.json", JSON.stringify({ topics: TOPIC_ROUTES, sources: SOURCE_ROUTES, companies: COMPANY_ROUTES, general: GENERAL_ROUTES, fallback: DEFAULT_ROUTE, mailboxes }, null, 2) + "\n");

if (EMAILS.filter((e) => !e.legacy).length !== 38) throw new Error("The departmental register must have 38 addresses");

let stale = 0;
for (const [rel, content] of outputs) {
  const file = join(ROOT, rel);
  if (CHECK) {
    if (!existsSync(file) || readFileSync(file, "utf8") !== content) { console.error(`Out of date: ${rel}`); stale++; }
    continue;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}
if (CHECK && stale) { console.error(`${stale} file(s) out of date. Run: node site/build.mjs`); process.exit(1); }
console.log(`${CHECK ? "Checked" : "Built"} ${outputs.size} files (${PAGES.length} pages).`);
