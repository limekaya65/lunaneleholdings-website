import { handleAdmin, currentUser } from "./admin.js";
import { crawlerToll } from "./crawler-toll.js";
import SUBDOMAINS from "./site/subdomains.json";
import ROUTING from "./site/routing.json";

// Lunanele Holdings website worker.
// Static files in /public are served by Cloudflare first (see wrangler.toml). The Worker runs for:
//  - "/" on every hostname and "/products" (run_worker_first in wrangler.toml), so subdomains can be
//    routed by hostname and the admin products API is not shadowed by the /products/ catalogue;
//  - any request that does not match a static file (API, admin, gateway paths, redirects, 404s).

const APEX = "lunaneleholdings.com";
const ORIGIN = `https://${APEX}`;

const json = (data, status = 200, extra = {}) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "X-Robots-Tag": "noindex", ...extra },
  });

// Admin = signed-in admin session, or (for scripts) a Bearer ADMIN_TOKEN secret.
const isAdmin = async (request, env) => {
  const auth = request.headers.get("Authorization") || "";
  if (env.ADMIN_TOKEN && env.ADMIN_TOKEN.length >= 24 && auth === `Bearer ${env.ADMIN_TOKEN}`) return true;
  return Boolean(await currentUser(request, env));
};

export const clean = (v, max) => String(v ?? "").trim().slice(0, max);

// Strip anything that could be read as HTML before it goes into an email.
export const plain = (v) => String(v).replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[c]);

// Confidential reports must never travel through the general enquiry system.
export const CONFIDENTIAL_TOPIC = /whistle|breach|corrupt|bribe|protected disclosure/i;

// Departmental routing (site/data.mjs → site/routing.json). Returns { local, dept, address }.
const TOPIC_RULES = ROUTING.topics.map(([re, local]) => [new RegExp(re, "i"), local]);
export function routeDepartment(topic, source, company) {
  const hit = TOPIC_RULES.find(([re]) => re.test(topic || ""));
  const bySource = ROUTING.sources[String(source || "").split(":")[0]];
  const byCompany = (ROUTING.companies || {})[String(company || "")];
  const general = ROUTING.general || [];
  // A chosen company wins over general departments, never over specific ones (fraud, privacy, careers...).
  let local = hit?.[1];
  if (byCompany && (!local || general.includes(local))) local = byCompany;
  local = local || bySource || ROUTING.fallback;
  const box = ROUTING.mailboxes[local];
  return { local, dept: box.dept, address: `${local}@${APEX}`, verified: box.verified };
}

// Spam signs that need no outside service: a form sent within 3 seconds of the page opening
// (people take longer to type), or a message that is mostly links.
export const MIN_FORM_MS = 3000;
// The browser measures the time itself (elapsed, in ms), so a wrong clock on either side can't drop a real enquiry.
export function looksAutomated(body) {
  if (body.elapsed === undefined || body.elapsed === null || body.elapsed === "") return false;
  const ms = Number(body.elapsed);
  return Number.isFinite(ms) && ms >= 0 && ms < MIN_FORM_MS;
}
export const tooManyLinks = (message) => (String(message).match(/https?:\/\/|www\./gi) || []).length > 3;

// Emails relations@ via the lunanele-email worker (service binding, never public internet).
async function notify(env, e) {
  if (!env.EMAILER) return;
  try {
    await env.EMAILER.fetch("https://lunanele-email/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: plain(`${e.name}${e.organisation ? " (" + e.organisation + ")" : ""}`),
        email: plain(e.email),
        message: plain(`[Website enquiry ${e.ref}: ${e.topic || "General"}]\nDepartment: ${e.route.dept} (${e.route.address}${e.route.verified ? "" : ", mailbox not yet verified"})\n\n${e.message}`),
      }),
    });
  } catch (err) {
    console.error("enquiry email failed", err);
  }
}

// Optional: hand non-sensitive enquiries to LunaCore's public enquiry intake, where the Front Desk
// agent drafts a reply for a person to approve. Off unless LUNACORE_ENQUIRY_URL is set (a secret or
// var). Careers and privacy topics are never forwarded, so personal details of candidates and data
// subjects are not shared with AI tools.
export const LUNACORE_EXCLUDED = /career|trainee|internship|privacy|paia|popia|fraud|impersonat|security/i;
async function forwardToLunaCore(env, e) {
  const url = env.LUNACORE_ENQUIRY_URL;
  if (!url || !/^https:\/\//.test(url) || LUNACORE_EXCLUDED.test(`${e.topic} ${e.source}`)) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: e.name.slice(0, 100), contact: e.email, message: `[${e.ref} · ${e.route.dept} · ${e.topic}]\n${e.message}`.slice(0, 3000), consent: true, website: "" }),
    });
  } catch (err) {
    console.error("lunacore forward failed", err);
  }
}

// Luna Cybersecurity's free check, customer accounts (/app) and linked pages live on the lunanele-gateway
// Worker, which is Lunanele Technology's own site (tech.lunaneleholdings.com). The holding company's
// site sells nothing (Wesley, 31 Dec 2026), so a visitor who opens one of these pages here (for example
// from the flyer's QR code, lunaneleholdings.com/security) is sent on to the same page on the
// Technology site. Other requests (form posts, signed deep-scan results) are still passed straight
// through, so nothing that posts to the old address breaks.
const GATEWAY_ORIGIN = "https://tech.lunaneleholdings.com";
const GATEWAY_PATHS = new Set(["/security", "/quote", "/pricing", "/privacy", "/terms"]);

export function isGatewayPath(pathname) {
  const p = pathname.replace(/\/+$/, "") || "/";
  return GATEWAY_PATHS.has(p) || p.startsWith("/security/") || p === "/app" || p.startsWith("/app/");
}

// Holdings product pages that moved to Lunanele Technology's site.
export function techRedirect(pathname) {
  if (pathname === "/products/" || pathname === "/catalogue") return GATEWAY_ORIGIN + "/products";
  const m = pathname.match(/^\/products\/([a-z0-9-]+)\/$/);
  if (m) return GATEWAY_ORIGIN + (m[1] === "luna-cybersecurity" ? "/products/luna-cybersecurity" : "/products");
  if (pathname === "/support/" || pathname === "/support") return GATEWAY_ORIGIN + "/contact";
  return null;
}

async function toGateway(request, env, url) {
  if (env.GATEWAY) return env.GATEWAY.fetch(request);
  // Without the service binding, send the visitor to the gateway directly.
  return Response.redirect(GATEWAY_ORIGIN + url.pathname + url.search, 302);
}

// Old addresses that moved. Permanent redirects keep links and search rankings working.
export const REDIRECTS = {
  "/financial": "/capital/", "/financial/": "/capital/",
  "/fx": "/fx-trading/", "/agribusiness": "/agriculture/", "/agribusiness/": "/agriculture/",
  "/privacy-policy": "/privacy-centre/", "/whistleblowing": "/report/whistleblowing/",
  "/terms-and-conditions": "/website-terms/",
  "/status": "/technology/", "/status/": "/technology/",
};

// Hostname routing for institutional subdomains (site/subdomains.json). Public subdomains redirect
// to the canonical page on the main domain, so search engines index one copy of each page.
// Restricted subdomains send people to the authenticated admin sign-in, or are closed.
export function routeHost(url) {
  const host = url.hostname.toLowerCase();
  if (host === APEX || !host.endsWith("." + APEX)) return null;
  const sub = host.slice(0, -(APEX.length + 1));
  if (sub === "www" || sub === "tech") return null; // existing behaviour unchanged
  const r = SUBDOMAINS[sub];
  if (!r) return null;
  if (r.restricted && !r.path) return new Response("Not available.", { status: 404, headers: { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" } });
  const target = r.restricted ? r.path : (url.pathname === "/" ? r.path : url.pathname) + url.search;
  return new Response(null, { status: r.restricted ? 302 : 301, headers: { Location: ORIGIN + target, "X-Robots-Tag": "noindex" } });
}

const SECURITY_TXT = `Contact: mailto:relations@lunaneleholdings.com\nExpires: 2027-12-10T00:00:00.000Z\nPreferred-Languages: en\nCanonical: ${ORIGIN}/.well-known/security.txt\nPolicy: ${ORIGIN}/report/security/\n`;

async function notFound(request, env) {
  if (env.ASSETS) {
    const page = await env.ASSETS.fetch(new Request(new URL("/404.html", request.url), { method: "GET" }));
    if (page.ok) return new Response(page.body, { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  }
  return new Response("Not Found", { status: 404 });
}

// GET /api/status: public, cached briefly. Reports component health only, never internal detail.
async function status(env) {
  const withTimeout = (p, ms = 4000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
  const check = async (fn) => { try { return (await withTimeout(fn())) ? "up" : "degraded"; } catch { return "down"; } };
  const [enquiries, gateway, email] = await Promise.all([
    check(async () => env.DB && (await env.DB.prepare("SELECT 1 AS ok").first())?.ok === 1),
    check(async () => env.GATEWAY && (await env.GATEWAY.fetch("https://tech.lunaneleholdings.com/health")).ok),
    check(async () => env.EMAILER && (await env.EMAILER.fetch("https://lunanele-email/")).ok),
  ]);
  return json({ checked_at: new Date().toISOString(), components: { website: { state: "up" }, enquiries: { state: enquiries }, gateway: { state: gateway }, email: { state: email } } }, 200, { "Cache-Control": "public, max-age=60" });
}

const site = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const hosted = routeHost(url);
    if (hosted) return hosted;

    // AI crawlers pay to read content pages (crawler-toll.js). Monitor-only unless switched on.
    const toll = await crawlerToll(request, env, (r) => (env.ASSETS ? env.ASSETS.fetch(r) : notFound(r, env)));
    if (toll) return toll;

    if (isGatewayPath(url.pathname)) {
      // Page visits go to the same page on Lunanele Technology's site (the test copy keeps its own gateway).
      if ((request.method === "GET" || request.method === "HEAD") && !isTestCopy(env)) {
        return new Response(null, { status: 302, headers: { Location: GATEWAY_ORIGIN + url.pathname + url.search, "Cache-Control": "no-store" } });
      }
      try {
        return await toGateway(request, env, url);
      } catch (err) {
        console.error("gateway proxy error", err);
        return Response.redirect(GATEWAY_ORIGIN + url.pathname + url.search, 302);
      }
    }

    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
      try {
        const res = await handleAdmin(request, env);
        const out = new Response(res.body, res);
        out.headers.set("X-Robots-Tag", "noindex, nofollow");
        return out;
      } catch (err) {
        console.error("admin error", err);
        return new Response("Something went wrong. Please try again.", { status: 500, headers: { "Cache-Control": "no-store" } });
      }
    }

    if (REDIRECTS[url.pathname]) return Response.redirect(ORIGIN + REDIRECTS[url.pathname], 301);
    const moved = (request.method === "GET" || request.method === "HEAD") && techRedirect(url.pathname);
    if (moved) return Response.redirect(moved, 301);

    if (url.pathname === "/.well-known/security.txt") return new Response(SECURITY_TXT, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" } });

    if (url.pathname === "/api/status" && request.method === "GET") return status(env);

    // POST /api/enquiry — public contact form
    if (url.pathname === "/api/enquiry" && request.method === "POST") {
      if (!(request.headers.get("Content-Type") || "").includes("application/json")) return json({ error: "Invalid request" }, 415);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid request" }, 400);
      }
      if (!body || typeof body !== "object") return json({ error: "Invalid request" }, 400);
      if (body.website) return json({ ok: true }); // honeypot: silently drop bots
      if (looksAutomated(body)) return json({ ok: true }); // sent too fast to be a person: silently drop

      const name = clean(body.name, 120);
      const email = clean(body.email, 200);
      const organisation = clean(body.organisation, 160);
      const topic = clean(body.topic, 80);
      const source = clean(body.source, 60).replace(/[^a-z0-9:_-]/gi, "");
      const message = clean(body.message, 4000);
      const company = clean(body.company, 30).replace(/[^a-z-]/g, "");

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
        return json({ error: "Please provide your name, a valid email and a message." }, 400);
      }
      if (body.consent !== true && body.consent !== "yes") {
        return json({ error: "Please confirm you have read the privacy notice so we can reply to you." }, 400);
      }
      if (tooManyLinks(message)) {
        return json({ error: "Please send no more than three links in your message." }, 400);
      }
      if (CONFIDENTIAL_TOPIC.test(topic)) {
        return json({ error: "Confidential reports cannot be sent through this form. Please follow the instructions at lunaneleholdings.com/report/." }, 400);
      }

      // Spam limits: 3 per sender per hour, 60 site-wide per hour.
      const { results: [lim] } = await env.DB.prepare(
        "SELECT SUM(email = ?) AS mine, COUNT(*) AS total FROM enquiries WHERE created_at > datetime('now', '-1 hour')"
      ).bind(email).all();
      if ((lim?.mine ?? 0) >= 3 || (lim?.total ?? 0) >= 60) {
        return json({ error: "Too many enquiries. Please try again later or WhatsApp us." }, 429);
      }

      const route = routeDepartment(topic, source, company);
      const storedTopic = `${source ? `${topic} [${source}]` : topic}${company && ROUTING.companies?.[company] ? ` {${company}}` : ""} → ${route.local}`.slice(0, 160);
      try {
        const res = await env.DB.prepare(
          "INSERT INTO enquiries (name, email, organisation, topic, message, country, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?)"
        )
          .bind(name, email, organisation, storedTopic, message, request.cf?.country || null, clean(request.headers.get("User-Agent"), 300))
          .run();
        const ref = `LH-${String(res?.meta?.last_row_id ?? Date.now()).padStart(6, "0")}`;
        const e = { name, email, organisation, topic: storedTopic, source, message, ref, route };
        ctx.waitUntil(Promise.all([notify(env, e), forwardToLunaCore(env, e)]));
        return json({ ok: true, ref, department: route.dept });
      } catch (err) {
        console.error("enquiry insert failed", err);
        return json({ error: "Could not save enquiry" }, 500);
      }
    }

    // GET /api/enquiries — admin only (Authorization: Bearer <ADMIN_TOKEN>)
    if (url.pathname === "/api/enquiries" && request.method === "GET") {
      if (!(await isAdmin(request, env))) return json({ error: "Unauthorised" }, 401);
      const { results } = await env.DB.prepare(
        "SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200"
      ).all();
      return json(results);
    }

    // GET /products — admin only
    // (/products runs Worker-first so this API is not shadowed by the /products/ catalogue page;
    // visitors without admin credentials are sent to the catalogue.)
    if (url.pathname === "/products" && request.method === "GET") {
      if (!(await isAdmin(request, env))) return Response.redirect(GATEWAY_ORIGIN + "/products", 301);
      const { results } = await env.DB.prepare(
        "SELECT * FROM products ORDER BY updated_at DESC"
      ).all();
      return json(results);
    }

    // POST /products — admin only
    if (url.pathname === "/products" && request.method === "POST") {
      if (!(await isAdmin(request, env))) return json({ error: "Unauthorised" }, 401);
      const b = await request.json().catch(() => ({}));
      if (!b.id || !b.name) return json({ error: "Missing required fields (id, name)" }, 400);
      await env.DB.prepare(
        "INSERT INTO products (id, name, owner_entity, description, status, url) VALUES (?, ?, ?, ?, ?, ?)"
      )
        .bind(b.id, b.name, b.owner_entity ?? null, b.description ?? null, b.status ?? "building", b.url ?? null)
        .run();
      return json({ ok: true });
    }

    // "/" reaches the Worker first (for hostname routing); serve the homepage asset.
    if (url.pathname === "/" && env.ASSETS) return env.ASSETS.fetch(request);

    // Content pages (paths ending in "/") reach the Worker first so the crawler toll can see them
    // (run_worker_first in wrangler.toml); everyone it lets through gets the page itself.
    if (url.pathname.endsWith("/") && (request.method === "GET" || request.method === "HEAD") && env.ASSETS) {
      const page = await env.ASSETS.fetch(request);
      if (page.status !== 404) return page;
    }

    // Anything else that isn't a static file: a real 404 (previously the homepage was returned
    // with status 200, which search engines treat as duplicate "soft 404" pages).
    return notFound(request, env);
  },
};

// Test copy (Worker lunaneleholdings-website-test, wrangler.toml [env.test]). Same site, served on
// workers.dev with run_worker_first = true so that every response, static files included, is marked
// noindex and robots.txt blocks all crawlers. Production (LUNANELE_ENV unset) is unchanged.
export function isTestCopy(env) {
  return env?.LUNANELE_ENV === "test";
}

const TEST_ROBOTS = "User-agent: *\nDisallow: /\n";

async function testCopyFetch(request, env, ctx) {
  const url = new URL(request.url);
  if (url.pathname === "/robots.txt") {
    return new Response(TEST_ROBOTS, { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" } });
  }
  let res = await site.fetch(request, env, ctx);
  // With run_worker_first = true the Worker also sees requests for static files; the site's own
  // handler answers those with its 404 page, so serve the file instead when one exists.
  if (res.status === 404 && (request.method === "GET" || request.method === "HEAD") && env.ASSETS) {
    const file = await env.ASSETS.fetch(request);
    if (file.status !== 404) res = file;
  }
  const out = new Response(res.body, res);
  out.headers.set("X-Robots-Tag", "noindex, nofollow");
  return out;
}

// public/_headers only reaches responses served straight from static files. The homepage (run
// Worker-first), /products, the 404 page, redirects, /api/* and /admin are made by this Worker, so
// it adds the same browser protections to any of them that don't already carry one.
// Keep in step with the "/*" block in public/_headers (tests/worker.test.mjs checks this).
export const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests",
};

export function withSecurityHeaders(res) {
  // A 101 (websocket) response can't be rebuilt; nothing here sends one, but stay safe.
  if (!res || res.status === 101) return res;
  const missing = Object.keys(SECURITY_HEADERS).filter((k) => !res.headers.has(k));
  if (!missing.length) return res;
  const out = new Response(res.body, res);
  for (const k of missing) out.headers.set(k, SECURITY_HEADERS[k]);
  return out;
}

export default {
  async fetch(request, env, ctx) {
    if (isTestCopy(env)) return withSecurityHeaders(await testCopyFetch(request, env, ctx));
    return withSecurityHeaders(await site.fetch(request, env, ctx));
  },
};
