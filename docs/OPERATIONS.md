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

The departmental register has **38 addresses** (`EMAILS` in `site/data.mjs`, in register order). Seven earlier addresses that pages already refer to (office@, communications@, stakeholders@, trainees@, popia@, paia@, abuse@) are kept and marked `legacy: true`.

The only address confirmed as working is **relations@lunaneleholdings.com**. Every other address appears on /contact/ as "being activated", and visitors are told to write to relations@ in the meantime.

### Routing plan

| Addresses | Destination |
|---|---|
| whistleblowing@, databreach@ | The designated **confidential** inbox only. Never the group inbox, never a shared system |
| The other 36 register addresses | The designated, verified **group** inbox |

### Activating the routes

1. Cloudflare dashboard → Email Routing → Destination addresses: add the group inbox and the confidential inbox, then click the verification link Cloudflare emails to each.
2. Create an API token: My Profile → API Tokens → Create → Custom, permission *Zone · Email Routing Rules · Edit*, zone lunaneleholdings.com.
3. Dry run, then apply (nothing is deleted or edited; existing rules are reported):

   ```
   CF_API_TOKEN=... CF_ZONE_ID=... GROUP_INBOX=... CONFIDENTIAL_INBOX=... node scripts/email-routing.mjs
   CF_API_TOKEN=... CF_ZONE_ID=... GROUP_INBOX=... CONFIDENTIAL_INBOX=... node scripts/email-routing.mjs --apply
   ```

4. From an outside account, send a test message to each address and confirm it arrives.
5. Set `verified: true` on each confirmed address in `site/data.mjs`, run `node site/build.mjs`, commit and push. Only then does the site publish it as a working address.

**Outgoing mail.** Email Routing only forwards incoming mail. Replying *as* a departmental address needs a separate setup: a "Send mail as" alias in the group inbox (Google Workspace or Gmail) with SMTP, or Cloudflare Email Sending. Until that is set up, replies come from the destination inbox.

**whistleblowing@ and databreach@.** After their routes are verified, update `/report/whistleblowing/` and `/report/data-breach/` to publish them. The website enquiry API keeps refusing these topics, so confidential reports never enter the general database.

### Departmental routing of website enquiries

Every form submission is assigned a department (`TOPIC_ROUTES`, then `SOURCE_ROUTES`, then enquiries@ in `site/data.mjs`, built into `site/routing.json`). The department is:

- stored with the enquiry (`topic … → <mailbox>`);
- shown in the notification email;
- returned to the visitor with the reference number;
- passed to LunaCore.

Until department mailboxes are verified, notifications still go to relations@, so nothing is lost. The build fails if a route points at a confidential mailbox.

## Enquiries and LunaCore

Website forms post to `/api/enquiry`. Each enquiry is stored in D1 (the `enquiries` table), emailed to relations@ through the `lunanele-email` Worker, and given a reference such as `LH-000123`.

Whistleblowing and breach topics are refused by the API: those reports never enter the general system.

Forwarding to LunaCore is **off**. To switch it on, set a Worker variable `LUNACORE_ENQUIRY_URL` to the HTTPS URL of LunaCore's `POST /api/v1/public/enquiry`. Careers, privacy, fraud and security topics are never forwarded.

## Rollback

Choose whichever is faster:

- **Cloudflare:** Workers & Pages → lunaneleholdings-website → Deployments → pick the previous version → Rollback. This takes effect immediately and needs no code.
- **Git:** `git revert -m 1 <merge-commit>` on `main`, then push. Cloudflare rebuilds the previous site.

The last production commit before this upgrade is `11b3207`.
