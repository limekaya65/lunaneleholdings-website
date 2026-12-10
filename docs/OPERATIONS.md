# Operating the website

## How the site is built

- Pages are generated from `site/*.mjs` into `public/`. Edit the source, then run `node site/build.mjs`.
  - Facts such as company details, products, statuses, emails and subdomains live in `site/data.mjs`. Change them there once and every page follows.
  - CI runs `node site/build.mjs --check` and fails if `public/` was edited by hand and no longer matches the source.
- `worker.js` handles routing, APIs and 404s. The admin backend in `admin.js` and the gateway paths are unchanged:
  - `/security`, `/quote`, `/pricing`, `/privacy`, `/terms` and `/app/*` go to the `lunanele-gateway` Worker.
  - `/admin` is the authenticated admin backend.
- Run all checks locally:

  ```
  node site/build.mjs --check && node tests/site-check.mjs && node --test tests/worker.test.mjs
  npx -y wrangler@4 deploy --dry-run --outdir /tmp/out
  ```

## Adding the five subsidiary logos

The original artwork from 9 December 2026 was not found in the repository, Google Drive, Gmail or Cloudflare R2. Until it is supplied, each subsidiary shows its name with a neutral pictogram. No substitute logos were drawn.

1. Put the original files in `public/brand/subsidiaries/`. Suggested names:

   | Company | File | Expected design |
   |---|---|---|
   | Lunanele Agribusiness | `agribusiness.jpg` | seedling above field rows |
   | Lunanele Infrastructure | `infrastructure.jpg` | four towers, curved foundation |
   | Lunanele Innovation Technology | `technology.jpg` | shield, crescent, arrow, "Guardians of Wealth" |
   | Lunanele Capital | `capital.jpg` | rising sun behind a mountain |
   | Lunanele FX Trading | `fx-trading.jpg` | candlesticks, crescent, arrow |

2. In `site/data.mjs`, set `logo: "/brand/subsidiaries/<file>"` on the matching entry in `SUBSIDIARIES`.
3. Run `node site/build.mjs`, commit and push.

## Institutional subdomains

The Worker already knows what each subdomain should do (`site/subdomains.json`, generated from `site/data.mjs`):

- **Public subdomains** redirect with a 301 to the matching page on lunaneleholdings.com. For example, careers.lunaneleholdings.com goes to /careers/. Only one copy of each page is indexed.
- **identity and audit** redirect to the admin sign-in.
- **mail** returns 404.
- **www and tech** are unchanged.

None of these subdomains, apart from www and tech, resolved on 10 December 2026. To switch one on, at no cost:

1. Cloudflare dashboard → Workers & Pages → lunaneleholdings-website → Settings → Domains & Routes → Add → Custom domain.
2. Enter, for example, `careers.lunaneleholdings.com`. Cloudflare creates the DNS record and the certificate.
3. Do not add custom domains for `mail` if mail services are, or will be, on that name. Check the existing MX and DNS records first.

## Email addresses

The only address confirmed as working is **relations@lunaneleholdings.com**. Every other address in the directory appears on the site as "being activated", and visitors are told to write to relations@ in the meantime.

To mark an address as working:

1. Create the route, as a Cloudflare Email Routing rule or a Google Workspace alias.
2. Send a test message from an outside account and confirm that it arrives.
3. Set `verified: true` on that address in `site/data.mjs`, rebuild and push.

**whistleblowing@ and databreach@** must route only to the specifically authorised confidential destination, never to a shared inbox or a general-purpose system. Their addresses are not published. To open those channels, first confirm who receives the reports and how they are protected; then update `/report/whistleblowing/` and `/report/data-breach/`.

## Enquiries and LunaCore

Website forms post to `/api/enquiry`. Each enquiry is stored in D1 (the `enquiries` table), emailed to relations@ through the `lunanele-email` Worker, and given a reference such as `LH-000123`.

Whistleblowing and breach topics are refused by the API: those reports never enter the general system.

Forwarding to LunaCore is **off**. To switch it on, set a Worker variable `LUNACORE_ENQUIRY_URL` to the HTTPS URL of LunaCore's `POST /api/v1/public/enquiry`. Careers, privacy, fraud and security topics are never forwarded.

## Rollback

Choose whichever is faster:

- **Cloudflare:** Workers & Pages → lunaneleholdings-website → Deployments → pick the previous version → Rollback. This takes effect immediately and needs no code.
- **Git:** `git revert -m 1 <merge-commit>` on `main`, then push. Cloudflare rebuilds the previous site.

The last production commit before this upgrade is `11b3207`.
