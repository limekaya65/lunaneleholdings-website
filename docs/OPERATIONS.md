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

## Subsidiary logos

Original logos for four subsidiaries were added on 11 December 2026, in `public/brand/subsidiaries/`:

| Company | Emblem (header, cards) | Full logo (media kit, link previews) |
|---|---|---|
| Lunanele Agribusiness | `agribusiness-mark.jpg` | `agribusiness.jpg` |
| Lunanele Infrastructure | `infrastructure-mark.jpg` | `infrastructure.jpg` |
| Lunanele Capital | `capital-mark.jpg` | `capital.jpg` |
| Lunanele FX Trading | `fx-trading-mark.jpg` | `fx-trading.jpg` |

On each subsidiary's own page the header and footer show that company's logo and name instead of the Lunanele Holdings logo, and link previews (`og:image`) use its full logo. All other pages keep the Holdings logo.

**Still missing: Lunanele Innovation Technology** (shield, crescent, arrow, "Guardians of Wealth"). Until it is supplied, /technology/ keeps the Holdings header and a neutral pictogram. To add it:

1. Put `technology.jpg` (full logo, 512 × 512) and `technology-mark.jpg` (emblem only, 192 × 192) in `public/brand/subsidiaries/`.
2. In `site/data.mjs`, set `logo: "/brand/subsidiaries/technology-mark.jpg", logoFull: "/brand/subsidiaries/technology.jpg"` on the technology entry.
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

**All 38 register addresses are live (11 December 2026).** They are routed with Google Workspace recipient address maps and confirmed with test messages. The 7 legacy addresses are not routed and no page uses them. To add an address later, follow the steps below and set `verified: true` only after its test message arrives.

### Where mail is hosted

lunaneleholdings.com mail is on **Google Workspace** (Business Standard); relations@ is a Workspace mailbox. Route the departmental addresses **in Google Workspace**. Do **not** enable Cloudflare Email Routing: it replaces the MX records and would cut off relations@. `scripts/email-routing.mjs` refuses to run while Cloudflare Email Routing is off.

### Routing plan

| Addresses | Destination |
|---|---|
| whistleblowing@, databreach@ | The designated **confidential** inbox only (an outside Gmail account, so reports are not readable by Workspace admins or shared staff). Never relations@ |
| The other 36 register addresses | relations@lunaneleholdings.com |

### Activating the routes (Google Admin console, no DNS change)

1. admin.google.com → Apps → Google Workspace → Gmail → **Routing** → **Recipient address map** → Configure.
2. Name it "Departmental addresses". Messages to affect: **All incoming messages**. Add the mappings in bulk (one `address, destination` per line). The list for relations@ is generated with:

   ```
   node -e 'const r=require("./site/routing.json");for(const[l,b]of Object.entries(r.mailboxes))if(b.register&&!b.confidential&&l!=="relations")console.log(`${l}@lunaneleholdings.com, relations@lunaneleholdings.com`)'
   ```

   Add whistleblowing@ and databreach@ → the confidential inbox as a **separate** recipient address map setting named "Confidential reporting", so it can be audited and restricted separately.
3. Save. Changes can take up to an hour.
4. From an outside account, send a test message to each address and confirm it arrives in the right inbox. The confidential addresses must arrive **only** in the confidential inbox.
5. Set `verified: true` on each confirmed address in `site/data.mjs`, run `node site/build.mjs`, commit and push. Only then does the site publish it as a working address.

**Outgoing mail.** A recipient address map only delivers incoming mail. To reply *as* a department, add that address as an **alias** of relations@ (Admin console → Directory → Users → relations@ → Alternate email addresses; up to 30 per user), then in relations@'s Gmail: Settings → Accounts → Send mail as → add it. An address that is an alias no longer needs a map entry. Never add whistleblowing@ or databreach@ as aliases of a shared mailbox.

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
