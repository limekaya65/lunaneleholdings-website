// Crawler toll: AI crawlers pay to read the website's content pages; people and search engines don't.
//
// How it works (x402 v2, https://www.x402.org):
//   1. A known AI crawler asks for a content page.
//   2. In "charge" mode it gets HTTP 402 with a PAYMENT-REQUIRED header: the price in USDC, the network
//      and the wallet to pay. In "monitor" mode (the default) it gets the page as normal, and the Worker
//      only logs what it would have charged.
//   3. A crawler that pays retries with a PAYMENT-SIGNATURE header. The Worker checks it with an x402
//      facilitator (verify, then settle) and serves the page only after the payment has settled, with a
//      PAYMENT-RESPONSE header carrying the transaction.
//
// Safety rails in this version:
//   - TESTNET ONLY. The one network is Base Sepolia (test USDC, no real money). Taking real payments
//     needs a code change and review, not just a setting.
//   - Charging needs both CRAWLER_TOLL_MODE = "charge" and a valid CRAWLER_TOLL_PAY_TO wallet address.
//     Without either, it stays in monitor mode.
//   - Only GET/HEAD requests for public content pages are ever charged. The homepage, legal and
//     statutory pages (PAIA, POPIA, privacy, terms, fraud and reporting pages), the contact page, the
//     product catalogue, robots.txt, the sitemap, security.txt, /api, /admin and Luna Cybersecurity's
//     gateway pages are always free.
//   - Search engines (Googlebot, Bingbot, Applebot, DuckDuckBot, ...) are never on the list.
//   - The Worker never holds a private key. It only names the wallet that receives payment.
//
// Settings (Worker variables, set in the Cloudflare dashboard; none are required):
//   CRAWLER_TOLL_MODE         "off" | "monitor" (default) | "charge"
//   CRAWLER_TOLL_PAY_TO       receiving wallet address (0x + 40 hex characters)
//   CRAWLER_TOLL_PRICE_USD    price per page in USD, default 0.01, allowed 0.001 to 1.00
//   CRAWLER_TOLL_CHARGE       which kinds of AI crawler pay: comma list of training, search, user.
//                             Default "training" (bots that collect pages to train AI models).
//   CRAWLER_TOLL_FACILITATOR  x402 facilitator URL, default https://x402.org/facilitator

export const TESTNET = Object.freeze({
  network: "eip155:84532", // Base Sepolia
  asset: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", // test USDC on Base Sepolia (6 decimals)
  extra: { name: "USDC", version: "2" },
});
const DEFAULT_FACILITATOR = "https://x402.org/facilitator";

// Self-identifying AI crawlers, by the user agent they publish. Kinds:
//   training: collects pages to train AI models
//   search:   builds an AI search index (answers link back to the site)
//   user:     fetches a page live because a person asked an AI assistant about it
export const AI_CRAWLERS = [
  ["GPTBot", "training", "OpenAI"],
  ["ClaudeBot", "training", "Anthropic"],
  ["anthropic-ai", "training", "Anthropic"],
  ["CCBot", "training", "Common Crawl"],
  ["Bytespider", "training", "ByteDance"],
  ["meta-externalagent", "training", "Meta"],
  ["FacebookBot", "training", "Meta"],
  ["Amazonbot", "training", "Amazon"],
  ["cohere-training-data-crawler", "training", "Cohere"],
  ["cohere-ai", "training", "Cohere"],
  ["Diffbot", "training", "Diffbot"],
  ["AI2Bot", "training", "Allen Institute"],
  ["Ai2Bot-Dolma", "training", "Allen Institute"],
  ["omgili", "training", "Webz.io"],
  ["Webzio-Extended", "training", "Webz.io"],
  ["Timpibot", "training", "Timpi"],
  ["ImagesiftBot", "training", "ImageSift"],
  ["img2dataset", "training", "img2dataset"],
  ["PanguBot", "training", "Huawei"],
  ["OAI-SearchBot", "search", "OpenAI"],
  ["Claude-SearchBot", "search", "Anthropic"],
  ["PerplexityBot", "search", "Perplexity"],
  ["YouBot", "search", "You.com"],
  ["ChatGPT-User", "user", "OpenAI"],
  ["Claude-User", "user", "Anthropic"],
  ["Perplexity-User", "user", "Perplexity"],
  ["MistralAI-User", "user", "Mistral"],
  ["DuckAssistBot", "user", "DuckDuckGo"],
].map(([name, kind, operator]) => ({ name, kind, operator, re: new RegExp(`(^|[^a-z0-9-])${name.replace(/[-]/g, "\\-")}([^a-z0-9-]|$)`, "i") }));

// Returns { name, kind, operator } for a known AI crawler, or null (people, search engines, others).
export function identifyCrawler(request) {
  const ua = request.headers.get("User-Agent") || "";
  if (ua) for (const c of AI_CRAWLERS) if (c.re.test(ua)) return { name: c.name, kind: c.kind, operator: c.operator };
  // With Cloudflare Bot Management (not on the Free plan), verified AI crawlers are labelled too.
  if (request.cf?.verifiedBotCategory === "AI Crawler") return { name: "verified AI crawler", kind: "training", operator: "unknown" };
  return null;
}

// Pages that are never charged. Statutory and legal notices (PAIA manual, POPIA, privacy, terms)
// must stay freely readable, and the homepage and contact page let anyone discover the group.
const FREE_PREFIXES = ["/paia/", "/popia/", "/privacy-centre/", "/website-terms/", "/fraud-awareness/", "/report/", "/contact/", "/.well-known/"];
const FREE_EXACT = new Set(["/", "/robots.txt", "/sitemap.xml", "/security.txt", "/crawlers.json", "/404.html"]);
// Handled elsewhere (API, admin, Luna Cybersecurity's gateway pages) or sales pages that should stay open.
const NEVER = ["/api", "/admin", "/app", "/security", "/quote", "/pricing", "/privacy", "/terms", "/products"];

// Content pages are the generated HTML pages, which live at paths ending in "/" (for example /about/).
export function isChargeablePath(pathname) {
  if (FREE_EXACT.has(pathname)) return false;
  if (!pathname.endsWith("/")) return false;
  if (FREE_PREFIXES.some((p) => pathname.startsWith(p))) return false;
  if (NEVER.some((p) => pathname === p || pathname.startsWith(p + "/"))) return false;
  return true;
}

// "0.01" -> "10000" (USDC has 6 decimals). Returns null when outside 0.001 to 1.00 USD.
export function usdToAtomic(usd) {
  const s = String(usd ?? "").trim();
  if (!/^\d+(\.\d{1,6})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  const atomic = BigInt(whole) * 1_000_000n + BigInt((frac + "000000").slice(0, 6));
  if (atomic < 1_000n || atomic > 1_000_000n) return null;
  return atomic.toString();
}

const WALLET = /^0x[0-9a-fA-F]{40}$/;

export function readConfig(env = {}) {
  const requested = String(env.CRAWLER_TOLL_MODE || "monitor").trim().toLowerCase();
  const payTo = String(env.CRAWLER_TOLL_PAY_TO || "").trim();
  const priceUsd = String(env.CRAWLER_TOLL_PRICE_USD || "0.01").trim();
  const amount = usdToAtomic(priceUsd) || "10000";
  const kinds = new Set(String(env.CRAWLER_TOLL_CHARGE || "training").split(",").map((k) => k.trim().toLowerCase()).filter((k) => ["training", "search", "user"].includes(k)));
  const fac = String(env.CRAWLER_TOLL_FACILITATOR || DEFAULT_FACILITATOR).trim().replace(/\/+$/, "");
  const problems = [];
  if (!["off", "monitor", "charge"].includes(requested)) problems.push(`unknown CRAWLER_TOLL_MODE "${requested}"`);
  if (requested === "charge" && !WALLET.test(payTo)) problems.push("CRAWLER_TOLL_PAY_TO is missing or not a wallet address");
  if (env.CRAWLER_TOLL_PRICE_USD && !usdToAtomic(priceUsd)) problems.push("CRAWLER_TOLL_PRICE_USD must be between 0.001 and 1.00");
  if (!/^https:\/\/[^/]+/.test(fac)) problems.push("CRAWLER_TOLL_FACILITATOR must be an https URL");
  let mode = ["off", "monitor", "charge"].includes(requested) ? requested : "monitor";
  if (mode === "charge" && problems.length) mode = "monitor"; // never charge on a broken setup
  return { mode, payTo, amount, priceUsd: (Number(amount) / 1e6).toString(), kinds: kinds.size ? kinds : new Set(["training"]), facilitator: /^https:\/\//.test(fac) ? fac : DEFAULT_FACILITATOR, problems };
}

const b64encode = (obj) => {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
const b64decode = (s) => {
  const bin = atob(String(s).trim());
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
};

export function paymentRequirements(cfg) {
  return { scheme: "exact", network: TESTNET.network, amount: cfg.amount, asset: TESTNET.asset, payTo: cfg.payTo, maxTimeoutSeconds: 120, extra: { ...TESTNET.extra } };
}

function resourceFor(url) {
  return { url: url.origin + url.pathname, description: "Lunanele Holdings web page (AI crawler access, test network)", mimeType: "text/html" };
}

const NO_STORE = { "Cache-Control": "no-store", Vary: "User-Agent, PAYMENT-SIGNATURE", "X-Robots-Tag": "noindex" };

export function paymentRequiredResponse(url, cfg, error = "PAYMENT-SIGNATURE header is required", extraHeaders = {}) {
  const required = { x402Version: 2, error, resource: resourceFor(url), accepts: [paymentRequirements(cfg)] };
  const body = {
    message: "AI crawlers pay per page to read this site. Pay with x402 (https://www.x402.org) and retry with a PAYMENT-SIGNATURE header. Test network only: no real money.",
    price: { usd: cfg.priceUsd, asset: "USDC", network: "Base Sepolia (testnet)" },
    licensing: "https://lunaneleholdings.com/contact/",
    ...required,
  };
  return new Response(JSON.stringify(body), {
    status: 402,
    headers: { "Content-Type": "application/json", "PAYMENT-REQUIRED": b64encode(required), ...NO_STORE, ...extraHeaders },
  });
}

// The signed payment must be for exactly what this page asks: same scheme, network, asset, wallet, amount.
export function matchesRequirements(payload, req) {
  const a = payload?.accepted;
  if (!payload || payload.x402Version !== 2 || !a || typeof payload.payload !== "object") return false;
  return a.scheme === req.scheme && a.network === req.network && String(a.amount) === req.amount
    && String(a.asset).toLowerCase() === req.asset.toLowerCase() && String(a.payTo).toLowerCase() === req.payTo.toLowerCase();
}

async function facilitator(cfg, step, body, fetchImpl) {
  const res = await fetchImpl(`${cfg.facilitator}/${step}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  let data = null;
  try { data = await res.json(); } catch { /* not JSON */ }
  return { ok: res.ok, data };
}

function log(event) {
  console.log(JSON.stringify({ event: "crawler_toll", ...event }));
}

// Main hook. Returns a Response when the toll answers the request itself (402, or the paid page),
// or null to let the site handle the request normally. Never throws.
export async function crawlerToll(request, env, serve, { fetchImpl = fetch } = {}) {
  try {
    if (request.method !== "GET" && request.method !== "HEAD") return null;
    const cfg = readConfig(env);
    if (cfg.mode === "off") return null;
    const url = new URL(request.url);
    if (!isChargeablePath(url.pathname)) return null;
    const bot = identifyCrawler(request);
    const signature = request.headers.get("PAYMENT-SIGNATURE");
    if (!bot && !signature) return null;
    const chargeable = Boolean(bot && cfg.kinds.has(bot.kind));

    if (cfg.mode === "monitor") {
      if (bot) log({ mode: "monitor", would_charge: chargeable, bot: bot.name, kind: bot.kind, operator: bot.operator, path: url.pathname, price_usd: chargeable ? cfg.priceUsd : "0", country: request.cf?.country || null, problems: cfg.problems.length ? cfg.problems : undefined });
      return null;
    }

    // Charge mode.
    if (!signature) {
      if (!chargeable) return null;
      log({ mode: "charge", outcome: "payment_required", bot: bot.name, kind: bot.kind, path: url.pathname, price_usd: cfg.priceUsd });
      return paymentRequiredResponse(url, cfg);
    }

    const req = paymentRequirements(cfg);
    let payload;
    try { payload = b64decode(signature); } catch { payload = null; }
    if (!matchesRequirements(payload, req)) {
      log({ mode: "charge", outcome: "payment_rejected", reason: "does_not_match", bot: bot?.name || null, path: url.pathname });
      return paymentRequiredResponse(url, cfg, "Payment does not match this page's price, network, asset or wallet");
    }

    const body = { x402Version: 2, paymentPayload: payload, paymentRequirements: req };
    const verified = await facilitator(cfg, "verify", body, fetchImpl);
    if (!verified.ok || verified.data?.isValid !== true) {
      log({ mode: "charge", outcome: "payment_rejected", reason: verified.data?.invalidReason || "verify_failed", bot: bot?.name || null, path: url.pathname });
      return paymentRequiredResponse(url, cfg, `Payment not valid: ${verified.data?.invalidReason || "verification failed"}`);
    }

    const settled = await facilitator(cfg, "settle", body, fetchImpl);
    const receipt = { success: Boolean(settled.data?.success), transaction: String(settled.data?.transaction || ""), network: settled.data?.network || req.network, payer: settled.data?.payer || verified.data?.payer };
    if (!settled.ok || settled.data?.success !== true) {
      log({ mode: "charge", outcome: "settlement_failed", reason: settled.data?.errorReason || "settle_failed", transaction: receipt.transaction || null, bot: bot?.name || null, path: url.pathname });
      return paymentRequiredResponse(url, cfg, `Payment did not settle: ${settled.data?.errorReason || "settlement failed"}`, { "PAYMENT-RESPONSE": b64encode({ ...receipt, success: false, errorReason: settled.data?.errorReason || "unexpected_settle_error" }) });
    }

    log({ mode: "charge", outcome: "paid", bot: bot?.name || null, kind: bot?.kind || null, path: url.pathname, price_usd: cfg.priceUsd, transaction: receipt.transaction, payer: receipt.payer });
    const page = await serve(request);
    const out = new Response(page.body, page);
    out.headers.set("PAYMENT-RESPONSE", b64encode(receipt));
    out.headers.set("Cache-Control", "private, no-store");
    return out;
  } catch (err) {
    console.error("crawler toll error", err);
    return null; // a fault here must never take the site down: serve the page normally
  }
}
