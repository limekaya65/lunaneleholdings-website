// Unit tests for worker.js routing and enquiry rules. Plain Node (node --test), no dependencies.
// worker.js imports JSON the way Wrangler bundles it, so the test loads a copy with an import attribute.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "lh-worker-"));
mkdirSync(join(dir, "site"));
copyFileSync(join(root, "admin.js"), join(dir, "admin.js"));
copyFileSync(join(root, "crawler-toll.js"), join(dir, "crawler-toll.js"));
copyFileSync(join(root, "site/subdomains.json"), join(dir, "site/subdomains.json"));
copyFileSync(join(root, "site/routing.json"), join(dir, "site/routing.json"));
writeFileSync(join(dir, "worker.mjs"), readFileSync(join(root, "worker.js"), "utf8")
  .replace('from "./site/subdomains.json";', 'from "./site/subdomains.json" with { type: "json" };')
  .replace('from "./site/routing.json";', 'from "./site/routing.json" with { type: "json" };'));
writeFileSync(join(dir, "package.json"), '{"type":"module"}');
const W = await import(pathToFileURL(join(dir, "worker.mjs")));
const worker = W.default;
const SUBS = JSON.parse(readFileSync(join(root, "site/subdomains.json"), "utf8"));

const u = (s) => new URL(s);

test("apex, www and tech hostnames are not rerouted", () => {
  for (const h of ["https://lunaneleholdings.com/", "https://www.lunaneleholdings.com/", "https://tech.lunaneleholdings.com/products"])
    assert.equal(W.routeHost(u(h)), null);
  assert.equal(W.routeHost(u("https://example.com/")), null);
  assert.equal(W.routeHost(u("https://evil-lunaneleholdings.com/")), null);
});

test("public subdomains redirect permanently to one canonical page on the main domain", () => {
  const [sub, r] = Object.entries(SUBS).find(([k, v]) => !v.restricted && v.path && k !== "www" && k !== "tech");
  const res = W.routeHost(u(`https://${sub}.lunaneleholdings.com/`));
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("Location"), "https://lunaneleholdings.com" + r.path);
  assert.match(res.headers.get("X-Robots-Tag"), /noindex/);
});

test("restricted subdomains never serve content", () => {
  for (const [sub, r] of Object.entries(SUBS).filter(([, v]) => v.restricted)) {
    const res = W.routeHost(u(`https://${sub}.lunaneleholdings.com/anything?x=1`));
    assert.ok(res, sub);
    if (r.path) { assert.equal(res.status, 302); assert.equal(res.headers.get("Location"), "https://lunaneleholdings.com" + r.path); }
    else assert.equal(res.status, 404);
  }
});

test("redirect table targets are canonical paths", () => {
  for (const [from, to] of Object.entries(W.REDIRECTS)) {
    assert.ok(from.startsWith("/") && to.startsWith("/") && to.endsWith("/"), from);
    assert.notEqual(from, to);
  }
  assert.equal(W.REDIRECTS["/financial/"], "/capital/");
});

test("gateway paths are preserved", () => {
  for (const p of ["/security", "/security/", "/security/scan", "/quote", "/pricing", "/privacy", "/terms", "/app", "/app/login"])
    assert.ok(W.isGatewayPath(p), p);
  for (const p of ["/", "/products/", "/privacy-centre/", "/report/security/", "/apple"])
    assert.ok(!W.isGatewayPath(p), p);
});

test("confidential topics are recognised and kept away from LunaCore", () => {
  for (const t of ["Whistleblowing", "Data breach", "Bribery", "Protected disclosure"]) assert.ok(W.CONFIDENTIAL_TOPIC.test(t), t);
  assert.ok(!W.CONFIDENTIAL_TOPIC.test("Procurement"));
  for (const t of ["Careers", "Traineeships", "Privacy request", "Fraud report", "Security disclosure"]) assert.ok(W.LUNACORE_EXCLUDED.test(t), t);
  assert.ok(!W.LUNACORE_EXCLUDED.test("Partnerships"));
});

test("plain() escapes HTML and clean() trims and limits", () => {
  assert.equal(W.plain(`<a href="x">'&`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;");
  assert.equal(W.clean("  abcdef ", 3), "abc");
  assert.equal(W.clean(undefined, 5), "");
});

// --- request-level tests with stub bindings ---
function env(over = {}) {
  const calls = { db: [], emailer: 0 };
  const db = {
    prepare(sql) {
      const st = { args: [], bind(...a) { st.args = a; return st; },
        async first() { calls.db.push(sql); return /count/i.test(sql) ? { n: 0 } : { ok: 1 }; },
        async run() { calls.db.push(sql); return { meta: { last_row_id: 42 } }; },
        async all() { calls.db.push(sql); return { results: [] }; } };
      return st;
    },
  };
  return { calls, env: {
    DB: db,
    ASSETS: { fetch: async (req) => new URL(req.url).pathname === "/404.html" ? new Response("<h1>404</h1>", { status: 200 }) : new Response("asset", { status: 200 }) },
    EMAILER: { fetch: async () => { calls.emailer++; return new Response("ok"); } },
    GATEWAY: { fetch: async () => new Response("gateway") },
    ...over } };
}
const ctx = { waitUntil() {}, passThroughOnException() {} };
const post = (body, type = "application/json") => new Request("https://lunaneleholdings.com/api/enquiry", { method: "POST", headers: { "Content-Type": type, "CF-Connecting-IP": "203.0.113.9" }, body: typeof body === "string" ? body : JSON.stringify(body) });
const good = { name: "Test Person", email: "test@example.com", topic: "Partnerships", message: "A real enquiry about partnerships.", consent: true, source: "/partnerships/" };

test("unknown paths return a real 404, not the homepage", async () => {
  const { env: e } = env();
  const res = await worker.fetch(new Request("https://lunaneleholdings.com/no-such-page"), e, ctx);
  assert.equal(res.status, 404);
  assert.match(res.headers.get("X-Robots-Tag"), /noindex/);
});

test("old addresses redirect", async () => {
  const { env: e } = env();
  const res = await worker.fetch(new Request("https://lunaneleholdings.com/financial/"), e, ctx);
  assert.equal(res.status, 301);
  assert.equal(new URL(res.headers.get("Location")).pathname, "/capital/");
});

test("gateway page visits go to the Technology site; posts still go to the gateway service", async () => {
  const { env: e } = env();
  const res = await worker.fetch(new Request("https://lunaneleholdings.com/security?d=example.co.za"), e, ctx);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("Location"), "https://tech.lunaneleholdings.com/security?d=example.co.za");
  const app = await worker.fetch(new Request("https://lunaneleholdings.com/app/login"), e, ctx);
  assert.equal(app.headers.get("Location"), "https://tech.lunaneleholdings.com/app/login");
  const post = await worker.fetch(new Request("https://lunaneleholdings.com/security/deep-scan", { method: "POST", body: "{}" }), e, ctx);
  assert.equal(await post.text(), "gateway");
});

test("/products API is admin-only and sends visitors to the Technology site's products", async () => {
  const { env: e } = env();
  const res = await worker.fetch(new Request("https://lunaneleholdings.com/products"), e, ctx);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("Location"), "https://tech.lunaneleholdings.com/products");
});

test("enquiry: wrong content type, missing consent and confidential topics are refused", async () => {
  const { env: e, calls } = env();
  assert.equal((await worker.fetch(post("name=x", "application/x-www-form-urlencoded"), e, ctx)).status, 415);
  assert.equal((await worker.fetch(post({ ...good, consent: false }), e, ctx)).status, 400);
  assert.equal((await worker.fetch(post({ ...good, topic: "Whistleblowing" }), e, ctx)).status, 400);
  assert.ok(!calls.db.some((s) => /insert/i.test(s)), "nothing stored");
  assert.equal(calls.emailer, 0);
});

test("enquiry: honeypot is silently accepted but not stored", async () => {
  const { env: e, calls } = env();
  const res = await worker.fetch(post({ ...good, website: "http://spam" }), e, ctx);
  assert.ok(res.status < 300);
  assert.ok(!calls.db.some((s) => /insert/i.test(s)));
});

test("enquiry: valid submission is stored and returns a reference", async () => {
  const { env: e, calls } = env();
  const res = await worker.fetch(post(good), e, ctx);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ref, "LH-000042");
  assert.ok(body.department);
  assert.ok(calls.db.some((s) => /insert into enquiries/i.test(s)));
});

const ROUTING = JSON.parse(readFileSync(join(root, "site/routing.json"), "utf8"));

test("email register: 38 departmental addresses, confidential ones flagged", () => {
  const boxes = Object.keys(ROUTING.mailboxes);
  const register = ["relations", "info", "enquiries", "chairperson", "governance", "legal", "compliance", "privacy", "informationofficer", "whistleblowing", "databreach", "security", "fraud", "careers", "hr", "procurement", "suppliers", "tenders", "finance", "accounts", "billing", "treasury", "sales", "support", "complaints", "partnerships", "media", "marketing", "government", "projects", "research", "innovation", "developers", "agribusiness", "infrastructure", "technology", "capital", "fxtrading"];
  assert.equal(register.length, 38);
  assert.deepEqual(boxes.filter((l) => ROUTING.mailboxes[l].register).sort(), [...register].sort());
  for (const l of register) assert.ok(boxes.includes(l), `${l}@ missing`);
  assert.equal(ROUTING.mailboxes.whistleblowing.confidential, true);
  assert.equal(ROUTING.mailboxes.databreach.confidential, true);
});

test("enquiries route to the right department and never to a confidential mailbox", () => {
  const cases = [
    ["Supplier registration: technology", "procurement", "suppliers"],
    ["Procurement enquiry", "procurement", "procurement"],
    ["Report impersonation", "fraud", "fraud"],
    ["Privacy or PAIA request", "contact", "informationofficer"],
    ["Register interest in future roles", "careers", "careers"],
    ["Register interest: internship", "traineeships", "careers"],
    ["Billing", "support", "billing"],
    ["Luna Cybersecurity account", "support", "support"],
    ["Interview request", "media", "media"],
    ["Feedback or complaint", "stakeholders", "complaints"],
    ["Municipality or government", "infrastructure", "government"],
    ["Buying produce, eggs or livestock", "agriculture", "agribusiness"],
    ["A project to price", "infrastructure", "infrastructure"],
    ["Something else", "product:tender-intelligence", "sales"],
    ["Demonstration or quote", "product:lunacore", "sales"],
    ["Security check follow-up", "technology", "security"],
    ["Group project funding question", "capital", "finance"],
    ["Something else", "capital", "capital"],
    ["General enquiry", "contact", "enquiries"],
  ];
  for (const [topic, source, want] of cases) assert.equal(W.routeDepartment(topic, source).local, want, `${topic} [${source}]`);
  for (const [topic, source] of cases) assert.ok(!ROUTING.mailboxes[W.routeDepartment(topic, source).local].confidential);
});

test("admin listing of enquiries requires authentication", async () => {
  const { env: e } = env();
  const res = await worker.fetch(new Request("https://lunaneleholdings.com/api/enquiries"), e, ctx);
  assert.equal(res.status, 401);
});

// Test copy (wrangler.toml [env.test]): same site on workers.dev, kept out of search engines.
const TEST_HOST = "https://lunaneleholdings-website-test.example.workers.dev";
const testAssets = { fetch: async (req) => {
  const p = new URL(req.url).pathname;
  if (p === "/404.html") return new Response("<h1>404</h1>", { status: 200 });
  if (p === "/about/") return new Response("about page", { status: 200 });
  return new Response("missing", { status: 404 });
} };

test("test copy switch is on only for LUNANELE_ENV=test", () => {
  assert.equal(W.isTestCopy({ LUNANELE_ENV: "test" }), true);
  for (const v of [undefined, "", "production", "TEST"]) assert.equal(W.isTestCopy({ LUNANELE_ENV: v }), false);
});

test("production robots.txt and headers are unchanged when the switch is off", async () => {
  const { env: e } = env();
  const res = await worker.fetch(new Request("https://lunaneleholdings.com/"), e, ctx);
  assert.equal(await res.text(), "asset");
  assert.equal(res.headers.get("X-Robots-Tag"), null);
});

test("test copy blocks every crawler and marks pages and static files noindex", async () => {
  const { env: e } = env({ LUNANELE_ENV: "test", ASSETS: testAssets });
  const robots = await worker.fetch(new Request(`${TEST_HOST}/robots.txt`), e, ctx);
  assert.equal(await robots.text(), "User-agent: *\nDisallow: /\n");
  const page = await worker.fetch(new Request(`${TEST_HOST}/about/`), e, ctx);
  assert.equal(page.status, 200);
  assert.equal(await page.text(), "about page");
  assert.equal(page.headers.get("X-Robots-Tag"), "noindex, nofollow");
  const missing = await worker.fetch(new Request(`${TEST_HOST}/no-such-page`), e, ctx);
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get("X-Robots-Tag"), "noindex, nofollow");
});

test("test copy sends gateway paths to its gateway binding and emails nobody", async () => {
  const { env: e, calls } = env({ LUNANELE_ENV: "test", ASSETS: testAssets, EMAILER: undefined, GATEWAY: { fetch: async () => new Response("test gateway") } });
  assert.equal(await (await worker.fetch(new Request(`${TEST_HOST}/security`), e, ctx)).text(), "test gateway");
  const res = await worker.fetch(post(good), e, ctx);
  assert.equal(res.status, 200);
  assert.equal(calls.emailer, 0);
});

test("Worker-made responses carry the site's browser security headers", async () => {
  const env = { ASSETS: { fetch: async () => new Response("<html>home</html>", { headers: { "Content-Type": "text/html" } }) } };
  for (const path of ["/", "/no-such-page", "/products"]) {
    const res = await worker.fetch(new Request("https://lunaneleholdings.com" + path, { redirect: "manual" }), { ...env, DB: { prepare: () => ({ all: async () => ({ results: [] }) }) } }, {});
    for (const [k, v] of Object.entries(W.SECURITY_HEADERS)) assert.equal(res.headers.get(k), v, `${path} ${k}`);
  }
  // A header a response already set is kept.
  const kept = W.withSecurityHeaders(new Response("x", { headers: { "X-Frame-Options": "SAMEORIGIN" } }));
  assert.equal(kept.headers.get("X-Frame-Options"), "SAMEORIGIN");
  assert.equal(kept.headers.get("X-Content-Type-Options"), "nosniff");
});

test("the Worker's security headers match public/_headers", () => {
  const block = readFileSync(join(root, "public/_headers"), "utf8").split(/\n(?=\S)/).find((b) => b.startsWith("/*\n"));
  const fromFile = Object.fromEntries(block.split("\n").slice(1).map((l) => l.trim()).filter(Boolean).map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
  assert.deepEqual(fromFile, W.SECURITY_HEADERS);
});


test("old product and support pages move to the Technology site; /status/ goes to Technology", async () => {
  const assets = { fetch: async (req) => { const p = new URL(req.url).pathname; if (p === "/404.html") return new Response("<h1>404</h1>", { status: 200 }); return new Response("missing", { status: 404 }); } };
  const e = { ASSETS: assets };
  const loc = async (path) => { const r = await worker.fetch(new Request("https://lunaneleholdings.com" + path), e, ctx); assert.equal(r.status, 301, path); return r.headers.get("Location"); };
  assert.equal(await loc("/products/"), "https://tech.lunaneleholdings.com/products");
  assert.equal(await loc("/products/luna-cybersecurity/"), "https://tech.lunaneleholdings.com/products/luna-cybersecurity");
  assert.equal(await loc("/products/old-product/"), "https://tech.lunaneleholdings.com/products");
  assert.equal(await loc("/support/"), "https://tech.lunaneleholdings.com/contact");
  assert.equal(new URL(await loc("/status/")).pathname, "/technology/");
});

test("enquiry: a chosen company routes general enquiries, never specific ones", () => {
  assert.equal(W.routeDepartment("Business or government partnership", "home", "agribusiness").local, "agribusiness");
  assert.equal(W.routeDepartment("Something else", "contact", "infrastructure").local, "infrastructure");
  assert.equal(W.routeDepartment("Our products and services", "home", "technology").local, "technology");
  assert.equal(W.routeDepartment("Careers", "home", "capital").local, "careers");
  assert.equal(W.routeDepartment("Supplier or vendor", "procurement", "agribusiness").local, "suppliers");
  assert.equal(W.routeDepartment("Media", "home", "technology").local, "media");
  assert.equal(W.routeDepartment("Something else", "home", "fx-trading").local, "enquiries", "FX Trading is not offered");
  assert.equal(W.routeDepartment("Something else", "home", "").local, "enquiries");
});

test("enquiry: sent within 3 seconds is silently dropped; slower or unmeasured is kept", async () => {
  const { env: e, calls } = env();
  const res = await worker.fetch(post({ ...good, elapsed: 800 }), e, ctx);
  assert.ok(res.status < 300);
  assert.ok(!calls.db.some((s) => /insert/i.test(s)));
  assert.equal(W.looksAutomated({ elapsed: 12000 }), false);
  assert.equal(W.looksAutomated({}), false);
  assert.equal((await worker.fetch(post({ ...good, elapsed: 15000 }), env().env, ctx)).status, 200);
});

test("enquiry: more than three links is refused with a clear message", async () => {
  const { env: e, calls } = env();
  const res = await worker.fetch(post({ ...good, message: "see http://a.example http://b.example http://c.example www.d.example now" }), e, ctx);
  assert.equal(res.status, 400);
  assert.ok(!calls.db.some((s) => /insert/i.test(s)));
});
