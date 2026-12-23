// Tests for crawler-toll.js (AI crawlers pay per page with x402; test network only).
// Plain Node (node --test), no dependencies, no network: the x402 facilitator is a fake.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as T from "../crawler-toll.js";

const WALLET = "0x209693Bc6afc0C5328bA36FaF03C514EF312287C";
const PAYER = "0x857b06519E91e3A54538791bDbb0E22373e36b66";
const UA = {
  human: "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  google: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  bing: "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  applebot: "Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15 (Applebot/0.1)",
  gptbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  claudebot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  oaisearch: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
  chatgptuser: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
};
const req = (path, ua, headers = {}, method = "GET") => new Request("https://lunaneleholdings.com" + path, { method, headers: { "User-Agent": ua, ...headers } });
const page = async () => new Response("<html>about</html>", { headers: { "Content-Type": "text/html" } });
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64");
const unb64 = (s) => JSON.parse(Buffer.from(s, "base64").toString("utf8"));
const CHARGE = { CRAWLER_TOLL_MODE: "charge", CRAWLER_TOLL_PAY_TO: WALLET };

function quietly(fn) {
  return async () => {
    const log = console.log;
    const lines = [];
    console.log = (l) => lines.push(l);
    try { await fn(lines); } finally { console.log = log; }
  };
}

function signedPayment(cfg = T.readConfig(CHARGE), override = {}) {
  const accepted = { ...T.paymentRequirements(cfg), ...override };
  return b64({
    x402Version: 2,
    resource: { url: "https://lunaneleholdings.com/about/", description: "x", mimeType: "text/html" },
    accepted,
    payload: { signature: "0xabc", authorization: { from: PAYER, to: accepted.payTo, value: accepted.amount, validAfter: "0", validBefore: "9999999999", nonce: "0x01" } },
  });
}

function fakeFacilitator({ valid = true, settled = true } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body });
    if (url.endsWith("/verify")) return Response.json(valid ? { isValid: true, payer: PAYER } : { isValid: false, invalidReason: "insufficient_funds", payer: PAYER });
    if (url.endsWith("/settle")) return Response.json(settled ? { success: true, transaction: "0xfeed", network: "eip155:84532", payer: PAYER } : { success: false, errorReason: "invalid_transaction_state", transaction: "", network: "eip155:84532" });
    return new Response("nope", { status: 404 });
  };
  return { calls, fetchImpl };
}

test("AI crawlers are recognised by user agent; people and search engines are not", () => {
  assert.equal(T.identifyCrawler(req("/about/", UA.gptbot)).kind, "training");
  assert.equal(T.identifyCrawler(req("/about/", UA.claudebot)).operator, "Anthropic");
  assert.equal(T.identifyCrawler(req("/about/", UA.oaisearch)).kind, "search");
  assert.equal(T.identifyCrawler(req("/about/", UA.chatgptuser)).kind, "user");
  for (const ua of [UA.human, UA.google, UA.bing, UA.applebot, ""]) assert.equal(T.identifyCrawler(req("/about/", ua)), null, ua);
  // Names only match as whole words.
  assert.equal(T.identifyCrawler(req("/about/", "NotGPTBotty/1.0")), null);
});

test("only content pages can be charged; legal, statutory and system pages stay free", () => {
  for (const p of ["/about/", "/leadership/", "/capital/", "/strategy/", "/announcements/"]) assert.ok(T.isChargeablePath(p), p);
  for (const p of ["/", "/paia/", "/popia/", "/privacy-centre/", "/website-terms/", "/fraud-awareness/", "/report/whistleblowing/", "/contact/",
    "/robots.txt", "/sitemap.xml", "/.well-known/security.txt", "/security/", "/security/check", "/app/", "/admin/", "/api/status", "/products/", "/logo.jpg", "/about"])
    assert.ok(!T.isChargeablePath(p), p);
});

test("prices convert to USDC base units and stay between $0.001 and $1", () => {
  assert.equal(T.usdToAtomic("0.01"), "10000");
  assert.equal(T.usdToAtomic("0.001"), "1000");
  assert.equal(T.usdToAtomic("1"), "1000000");
  for (const bad of ["0.0009", "1.01", "abc", "-1", "", "0.0000001"]) assert.equal(T.usdToAtomic(bad), null, bad);
});

test("settings: monitor by default, and charge only with a valid wallet; network is always the testnet", () => {
  assert.equal(T.readConfig({}).mode, "monitor");
  assert.equal(T.readConfig({ CRAWLER_TOLL_MODE: "off" }).mode, "off");
  assert.equal(T.readConfig({ CRAWLER_TOLL_MODE: "charge" }).mode, "monitor");
  assert.equal(T.readConfig({ CRAWLER_TOLL_MODE: "charge", CRAWLER_TOLL_PAY_TO: "0x123" }).mode, "monitor");
  assert.equal(T.readConfig({ ...CHARGE, CRAWLER_TOLL_PRICE_USD: "5" }).mode, "monitor");
  const cfg = T.readConfig(CHARGE);
  assert.equal(cfg.mode, "charge");
  assert.deepEqual([...cfg.kinds], ["training"]);
  const r = T.paymentRequirements(cfg);
  assert.equal(r.network, "eip155:84532");
  assert.equal(r.asset, T.TESTNET.asset);
  assert.equal(r.amount, "10000");
  // There is no setting that changes the network.
  assert.equal(T.paymentRequirements(T.readConfig({ ...CHARGE, CRAWLER_TOLL_NETWORK: "eip155:8453" })).network, "eip155:84532");
  assert.deepEqual([...T.readConfig({ CRAWLER_TOLL_CHARGE: "training, search ,bogus" }).kinds], ["training", "search"]);
});

test("monitor mode serves every page and only logs what it would charge", quietly(async (lines) => {
  assert.equal(await T.crawlerToll(req("/about/", UA.gptbot), {}, page), null);
  assert.equal(await T.crawlerToll(req("/about/", UA.oaisearch), {}, page), null);
  assert.equal(await T.crawlerToll(req("/about/", UA.human), {}, page), null);
  const events = lines.map((l) => JSON.parse(l));
  assert.equal(events.length, 2);
  assert.deepEqual(events.map((e) => [e.bot, e.would_charge]), [["GPTBot", true], ["OAI-SearchBot", false]]);
  assert.ok(events.every((e) => e.mode === "monitor"));
}));

test("off mode does nothing at all", quietly(async (lines) => {
  assert.equal(await T.crawlerToll(req("/about/", UA.gptbot), { CRAWLER_TOLL_MODE: "off" }, page), null);
  assert.equal(lines.length, 0);
}));

test("charge mode: an AI training crawler without payment gets 402 with x402 v2 payment details", quietly(async () => {
  const res = await T.crawlerToll(req("/about/", UA.gptbot), CHARGE, page);
  assert.equal(res.status, 402);
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  const required = unb64(res.headers.get("PAYMENT-REQUIRED"));
  assert.equal(required.x402Version, 2);
  assert.equal(required.resource.url, "https://lunaneleholdings.com/about/");
  assert.deepEqual(required.accepts[0], { scheme: "exact", network: "eip155:84532", amount: "10000", asset: T.TESTNET.asset, payTo: WALLET, maxTimeoutSeconds: 120, extra: { name: "USDC", version: "2" } });
  const body = await res.json();
  assert.match(body.message, /Test network only/);
  // HEAD is answered the same way.
  assert.equal((await T.crawlerToll(req("/about/", UA.gptbot, {}, "HEAD"), CHARGE, page)).status, 402);
}));

test("charge mode leaves people, search engines, free pages and uncharged crawler kinds alone", quietly(async () => {
  for (const ua of [UA.human, UA.google, UA.bing, UA.oaisearch, UA.chatgptuser]) assert.equal(await T.crawlerToll(req("/about/", ua), CHARGE, page), null, ua);
  for (const p of ["/", "/paia/", "/contact/", "/robots.txt"]) assert.equal(await T.crawlerToll(req(p, UA.gptbot), CHARGE, page), null, p);
  assert.equal(await T.crawlerToll(req("/about/", UA.gptbot, {}, "POST"), CHARGE, page), null);
  // Search bots pay only when that kind is switched on.
  assert.equal((await T.crawlerToll(req("/about/", UA.oaisearch), { ...CHARGE, CRAWLER_TOLL_CHARGE: "training,search" }, page)).status, 402);
}));

test("a valid payment is verified, settled, and only then is the page served with a receipt", quietly(async (lines) => {
  const f = fakeFacilitator();
  const res = await T.crawlerToll(req("/about/", UA.gptbot, { "PAYMENT-SIGNATURE": signedPayment() }), CHARGE, page, { fetchImpl: f.fetchImpl });
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "<html>about</html>");
  assert.deepEqual(f.calls.map((c) => c.url), ["https://x402.org/facilitator/verify", "https://x402.org/facilitator/settle"]);
  assert.equal(f.calls[0].body.x402Version, 2);
  assert.equal(f.calls[0].body.paymentRequirements.payTo, WALLET);
  const receipt = unb64(res.headers.get("PAYMENT-RESPONSE"));
  assert.deepEqual(receipt, { success: true, transaction: "0xfeed", network: "eip155:84532", payer: PAYER });
  assert.equal(res.headers.get("Cache-Control"), "private, no-store");
  assert.equal(JSON.parse(lines.at(-1)).outcome, "paid");
}));

test("a payment for the wrong amount, wallet or network is refused without asking the facilitator", quietly(async () => {
  for (const override of [{ amount: "1" }, { payTo: "0x0000000000000000000000000000000000000001" }, { network: "eip155:8453" }, { asset: "0x0000000000000000000000000000000000000002" }]) {
    const f = fakeFacilitator();
    const res = await T.crawlerToll(req("/about/", UA.gptbot, { "PAYMENT-SIGNATURE": signedPayment(undefined, override) }), CHARGE, page, { fetchImpl: f.fetchImpl });
    assert.equal(res.status, 402, JSON.stringify(override));
    assert.equal(f.calls.length, 0);
  }
  const garbage = await T.crawlerToll(req("/about/", UA.gptbot, { "PAYMENT-SIGNATURE": "not base64 json" }), CHARGE, page, { fetchImpl: fakeFacilitator().fetchImpl });
  assert.equal(garbage.status, 402);
}));

test("no page without settlement: failed verify or failed settle means 402", quietly(async () => {
  const bad = fakeFacilitator({ valid: false });
  const r1 = await T.crawlerToll(req("/about/", UA.gptbot, { "PAYMENT-SIGNATURE": signedPayment() }), CHARGE, page, { fetchImpl: bad.fetchImpl });
  assert.equal(r1.status, 402);
  assert.equal(bad.calls.length, 1); // never settled
  assert.match(unb64(r1.headers.get("PAYMENT-REQUIRED")).error, /insufficient_funds/);

  const unsettled = fakeFacilitator({ settled: false });
  const r2 = await T.crawlerToll(req("/about/", UA.gptbot, { "PAYMENT-SIGNATURE": signedPayment() }), CHARGE, page, { fetchImpl: unsettled.fetchImpl });
  assert.equal(r2.status, 402);
  assert.equal(unb64(r2.headers.get("PAYMENT-RESPONSE")).success, false);
}));

test("if the facilitator can't be reached, the toll steps aside instead of breaking the site", quietly(async () => {
  const err = console.error;
  console.error = () => {};
  try {
    const res = await T.crawlerToll(req("/about/", UA.gptbot, { "PAYMENT-SIGNATURE": signedPayment() }), CHARGE, page, { fetchImpl: async () => { throw new Error("down"); } });
    assert.equal(res, null);
  } finally { console.error = err; }
}));

// The Worker itself: content pages reach it first (run_worker_first "/*/"), so it must serve them.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "lh-toll-"));
mkdirSync(join(dir, "site"));
for (const f of ["admin.js", "crawler-toll.js", "site/subdomains.json", "site/routing.json"]) copyFileSync(join(root, f), join(dir, f));
writeFileSync(join(dir, "worker.mjs"), readFileSync(join(root, "worker.js"), "utf8")
  .replace('from "./site/subdomains.json";', 'from "./site/subdomains.json" with { type: "json" };')
  .replace('from "./site/routing.json";', 'from "./site/routing.json" with { type: "json" };'));
writeFileSync(join(dir, "package.json"), '{"type":"module"}');
const worker = (await import(pathToFileURL(join(dir, "worker.mjs")))).default;
const ASSETS = { fetch: async (r) => new URL(r.url).pathname === "/about/" ? new Response("<html>about</html>", { headers: { "Content-Type": "text/html" } }) : new Response("<html>404</html>", { status: 404 }) };

test("worker: people get content pages; unknown pages still 404", quietly(async () => {
  const ok = await worker.fetch(req("/about/", UA.human), { ASSETS }, {});
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), "<html>about</html>");
  assert.equal((await worker.fetch(req("/no-such-page/", UA.human), { ASSETS }, {})).status, 404);
}));

test("worker: monitor mode by default, 402 for AI training crawlers in charge mode", quietly(async () => {
  assert.equal((await worker.fetch(req("/about/", UA.gptbot), { ASSETS }, {})).status, 200);
  assert.equal((await worker.fetch(req("/about/", UA.gptbot), { ASSETS, ...CHARGE }, {})).status, 402);
  assert.equal((await worker.fetch(req("/about/", UA.google), { ASSETS, ...CHARGE }, {})).status, 200);
}));

test("wrangler.toml runs the Worker first for content pages only, not for images or scripts", () => {
  const toml = readFileSync(join(root, "wrangler.toml"), "utf8");
  const line = toml.match(/^run_worker_first = (\[.*\])$/m);
  assert.ok(line, "top-level run_worker_first array");
  assert.deepEqual(JSON.parse(line[1]), ["/", "/products", "/*/"]);
});
