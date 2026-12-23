# Crawler toll: AI crawlers pay to read the site

`crawler-toll.js` answers known AI crawlers on content pages with **HTTP 402 Payment Required** and a
price, using the open [x402](https://www.x402.org) standard. A crawler that pays in USDC gets the page,
with a receipt. People and search engines are never charged.

This version is **test network only** (Base Sepolia test USDC, no real money).

## Modes

| `CRAWLER_TOLL_MODE` | What happens |
| --- | --- |
| `monitor` (default) | Every page is served as normal. Each visit by a known AI crawler is logged as a `crawler_toll` event in Workers Observability, with whether it would have paid. |
| `charge` | Known AI crawlers of the kinds in `CRAWLER_TOLL_CHARGE` get 402 until they pay. Needs `CRAWLER_TOLL_PAY_TO`; without a valid wallet address it stays in monitor mode. |
| `off` | The toll does nothing. |

## Settings (Workers & Pages > lunaneleholdings-website > Settings > Variables and Secrets)

Set these as dashboard variables, not in `wrangler.toml` (a `[vars]` block there would replace the
dashboard's values on every deploy).

| Name | Default | Notes |
| --- | --- | --- |
| `CRAWLER_TOLL_MODE` | `monitor` | `off`, `monitor` or `charge` |
| `CRAWLER_TOLL_PAY_TO` | none | The wallet **address** that receives payments (0x + 40 characters). Never a private key or recovery phrase. |
| `CRAWLER_TOLL_PRICE_USD` | `0.01` | Per page, from 0.001 to 1.00 |
| `CRAWLER_TOLL_CHARGE` | `training` | Which crawlers pay: `training` (collect pages to train AI models), `search` (AI search indexes, which link back), `user` (a person asked an assistant to open the page). Comma-separated. |
| `CRAWLER_TOLL_FACILITATOR` | `https://x402.org/facilitator` | The service that checks and settles payments. The default is Coinbase's public test facilitator. |

## Always free

The homepage, contact page, product catalogue, PAIA, POPIA, privacy, terms, fraud-awareness and
reporting pages, `robots.txt`, the sitemap, `security.txt`, `/api`, `/admin` and Luna Cybersecurity's
gateway pages. Images, stylesheets and scripts are served straight from `./public` and never reach the
toll.

## Before it can see any crawler

1. The public site must be open (today a Cloudflare Access sign-in sits in front of it).
2. In **AI Crawl Control**, crawlers that should pay must be set to **Allow**, not Block, and the
   Cloudflare-managed `robots.txt` must not tell them to stay away. Otherwise they never reach the Worker.

## Test it on the test copy

Deploy the test copy (`npx wrangler deploy --env test`), set `CRAWLER_TOLL_MODE=charge` and a test
wallet address on `lunaneleholdings-website-test`, then:

```sh
curl -i -A "GPTBot/1.2" https://<test-copy>.workers.dev/about/     # 402 with PAYMENT-REQUIRED
curl -i https://<test-copy>.workers.dev/about/                     # 200 for people
```

A paying client such as `@x402/fetch` with Base Sepolia test USDC (Circle faucet) completes the payment.

## Going live later

Real payments need a code change (the network is fixed to the testnet in `crawler-toll.js`), a
production facilitator account, a wallet the company controls, and advice on tax and exchange control.
