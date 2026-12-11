// Static checks over public/: internal links resolve, JSON-LD parses, every page has a title,
// description and canonical, noindex pages stay out of the sitemap. Plain Node, no dependencies.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const PUB = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
// Paths served by the Worker or the gateway service rather than by static files.
const DYNAMIC = [/^\/(security|quote|pricing|privacy|terms)(\/|$)/, /^\/app(\/|$)/, /^\/admin(\/|$)/, /^\/api\//, /^\/products$/];
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(PUB);
const pages = files.filter((f) => f.endsWith(".html"));
const errors = [];
const resolves = (path) => {
  const p = decodeURI(path.split(/[?#]/)[0]);
  if (DYNAMIC.some((r) => r.test(p))) return true;
  const f = join(PUB, p);
  return (existsSync(f) && statSync(f).isFile()) || existsSync(join(f, "index.html"));
};
const sitemap = readFileSync(join(PUB, "sitemap.xml"), "utf8");
const inSitemap = new Set([...sitemap.matchAll(/<loc>https:\/\/lunaneleholdings\.com([^<]*)<\/loc>/g)].map((m) => m[1]));
let links = 0;
for (const f of pages) {
  const rel = f.slice(PUB.length);
  const html = readFileSync(f, "utf8");
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const v = m[1];
    if (/^(https?:|mailto:|tel:|#|data:)/.test(v)) continue;
    links++;
    if (!v.startsWith("/")) { errors.push(`${rel}: relative link ${v}`); continue; }
    if (!resolves(v)) errors.push(`${rel}: broken link ${v}`);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { errors.push(`${rel}: invalid JSON-LD (${e.message})`); }
  }
  if (rel.startsWith("/admin")) continue;
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
  if (!/<title>[^<]{10,}<\/title>/.test(html)) errors.push(`${rel}: missing title`);
  if (!/<meta name="description" content="[^"]{40,}"/.test(html)) errors.push(`${rel}: missing description`);
  if (!noindex && !/<link rel="canonical"/.test(html)) errors.push(`${rel}: missing canonical`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) errors.push(`${rel}: expected exactly one h1`);
  if (/<img(?![^>]*\balt=)/.test(html)) errors.push(`${rel}: img without alt`);
  if (/\son[a-z]+="/i.test(html)) errors.push(`${rel}: inline event handler (blocked by CSP)`);
  if (/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/.test(html)) errors.push(`${rel}: inline script (blocked by CSP)`);
  const path = rel.replace(/index\.html$/, "");
  if (noindex && inSitemap.has(path)) errors.push(`${rel}: noindex page listed in sitemap`);
}
for (const p of inSitemap) if (!resolves(p)) errors.push(`sitemap: ${p} does not resolve`);
// Confidential addresses may be published only once verified (routed to the confidential inbox),
// and only on their own reporting page and the contact directory.
const ROUTING = JSON.parse(readFileSync(new URL("../site/routing.json", import.meta.url), "utf8"));
const CONF_PAGES = { whistleblowing: ["/report/whistleblowing/index.html", "/contact/index.html"], databreach: ["/report/data-breach/index.html", "/contact/index.html"] };
for (const f of pages) for (const [local, allowed] of Object.entries(CONF_PAGES)) {
  if (!new RegExp(`mailto:${local}@`).test(readFileSync(f, "utf8"))) continue;
  if (!ROUTING.mailboxes[local].verified) errors.push(`${f.slice(PUB.length)}: unverified confidential address ${local}@ published`);
  else if (!allowed.includes(f.slice(PUB.length))) errors.push(`${f.slice(PUB.length)}: confidential address ${local}@ published outside its reporting page`);
}
if (errors.length) { console.error(errors.join("\n")); console.error(`\n${errors.length} problem(s).`); process.exit(1); }
console.log(`Site check passed: ${pages.length} pages, ${links} internal links, ${inSitemap.size} sitemap URLs.`);
