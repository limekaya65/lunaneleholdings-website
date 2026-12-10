# Execution report: institutional website upgrade

Date: 10 December 2026. Branch: `claude/institutional-headquarters`. Base: `main` at `11b3207`.

## Summary

The website was upgraded in place on the existing Cloudflare Worker and repository. Nothing was rebuilt from scratch.

- **Preserved:** the admin backend, the gateway routes (/security, /pricing, /quote, /privacy, /terms, /app), the enquiry database, the email notifications, the security headers and the opt-in analytics all work as before.
- **Added:**
  - 61 generated pages covering the group, the five subsidiaries, a 24-entry product catalogue, governance, compliance, privacy, careers, media, procurement, support, status and confidential reporting.
  - Real 404s, redirects for old addresses, routing for the institutional subdomains, a public status API and enquiry reference numbers.
- **Cost:** no paid service was activated and no new cost was incurred.

## Status by item

### Completed and tested (on the branch, not yet live)

| Item | How it was tested |
|---|---|
| Shared design: navy and champagne gold, Playfair Display and Inter, responsive layout, reduced-motion and print styles | Chromium screenshots of 12 pages at desktop (1366 px) and iPhone 13 sizes: no console errors, no horizontal overflow |
| 61 pages with one H1, title, description, canonical URL, Open Graph tags, JSON-LD and breadcrumbs | `tests/site-check.mjs`: 5,702 internal links resolve and every JSON-LD block parses |
| The site's existing Content-Security-Policy | Same check: no inline scripts or inline event handlers |
| Sitemap (47 indexable URLs) and robots.txt | Sitemap is valid XML. noindex pages (FX Trading, planned and restricted products, 404) are left out of the sitemap. /admin, /api/ and /app/ are disallowed |
| Real 404 page instead of the homepage served with status 200 | Worker unit test |
| Permanent redirects: /financial/ → /capital/ and other old addresses | Worker unit tests |
| Gateway paths still reach `lunanele-gateway`; `/products` admin API still admin-only (visitors go to the catalogue) | Worker unit tests |
| Enquiry API: JSON only, consent required, whistleblowing and breach topics refused, honeypot, existing rate limits, reference number `LH-000123` | Worker unit tests with stub bindings |
| Hostname routing for 24 institutional subdomains: public ones send a 301 to one canonical page (no duplicate indexing); identity and audit go to the admin sign-in; mail returns 404 | Worker unit tests |
| `/.well-known/security.txt` | Generated and checked |
| Worker bundles with every binding (DB, HDB, EMAILER, GATEWAY, ASSETS) | `wrangler deploy --dry-run` |
| CI now also runs the generator check, the site check and the Worker tests | Workflow updated; it runs on the pull request or push |

### Completed but needs a person's review before relying on it

- **Website privacy notice v1.0, website terms, candidate privacy notice.**
  - These were written for this upgrade and say only what the site actually does.
  - They need approval by the Information Officer or the director.
  - The PAIA manual is listed as a draft that is not yet approved.
- **Regulatory links.** 11 links go to official South African bodies: CIPC, the Information Regulator, FSCA, SARS, the B-BBEE Commission, IoDSA, Labour, Justice, the Public Protector, and gov.za pages for the Acts.
  - They could not be opened from the build environment, which blocks those hosts, so **they are not verified**.
  - Click through them once before going live.
- **Product statuses.** These come from the products database and the code repositories:
  - live: 2
  - early access: 4
  - in development: 2
  - internal: 2
  - planned: 13
  - restricted: 1

  Planned and restricted products are marked as such and are not indexed.
  - LEIP, LRIE and LunaForge have no product brief, so their pages say "in preparation" and do not expand the acronyms.
- **Capital page.** The old invitation to SMEs seeking investment was removed. The page now describes Capital's internal mandate, because the instruction is not to solicit investment.

### Deployed

- Merged into `main` as `1d73901` on 10 December 2026, with approval. GitHub CI passed.
- Cloudflare built and published it: the live `lunaneleholdings-website` Worker contains the new code (`routeHost`, `/api/status`).
- **Live pages could not be checked from outside.** From about 15:30 SAST, every address on lunaneleholdings.com redirects to a Cloudflare Access (Zero Trust) sign-in at `lunaholdings.cloudflareaccess.com`, including the homepage, robots.txt and the stylesheet. Earlier the same day the homepage returned 200 to the same client.
  - Access runs before the Worker, so this behaviour comes from a Cloudflare Access application covering the whole `lunaneleholdings.com` hostname, not from this code.
  - If Access was meant only for `/admin` or the restricted tools, the application's domain should be narrowed to those paths. Otherwise the public website, search engines and enquiry forms are locked out.

### Partially implemented

| Item | What is missing |
|---|---|
| Subsidiary logos | The originals from 9 December 2026 (for example 14988(1).jpg, 14994(1).jpg, 14986(1).jpg, 14992(1).jpg, 15001.jpg) were **not found** in Google Drive, Gmail, Cloudflare R2, this repository, lunanele-ai or lcis-luna. No replacements were drawn: subsidiaries show their names with neutral pictograms. Adding the logos takes about five minutes (`docs/OPERATIONS.md`). The Holdings logo (`logo.jpg`) is the original and is in use. |
| Email directory | Only relations@ is confirmed. The other 15 addresses are listed as "being activated" and visitors are pointed to relations@. They are not presented as working. |
| Whistleblowing and data-breach channels | No form, by design: a secure destination has not been confirmed. The pages explain how to ask relations@ for a secure contact without giving details, and how to go directly to the Public Protector or the Information Regulator. |
| Status page | Reports live health of the website, the enquiry database, the gateway and the email Worker. The gateway's `/health` answered with a redirect from outside, so it may show "degraded" until that is checked. |
| LunaCore integration | Built, but switched off until `LUNACORE_ENQUIRY_URL` is set. Confidential, careers, privacy, fraud and security topics are never forwarded. |
| Leadership page | Uses no photo. A file named "website headshot.png" exists in Drive but was not used without permission. |

### Blocked: needs access or a decision

| Item | Reason |
|---|---|
| DNS, Email Routing, WAF, Access, Turnstile review | The Cloudflare API token request was declined, so these could not be inspected. Workers, D1, KV and R2 were inspected read-only. MX records and forwarding rules were not touched. |
| Creating the 24 subdomains | Needs the dashboard (custom domains), so it was not done. Routing is ready in the Worker. |
| Production deploy | Merging to `main` publishes the site. It was left for your approval because it replaces the live homepage and publishes new legal notices. |
| FX Trading page | The holdings database policy says FX Trading is not public-facing unless the founder authorises a launch. The page is a short restrictions notice, marked noindex and left out of the sitemap. Remove it if even that is unwanted. |

## Security findings

1. **The `lunanele-email` Worker. Not fixed: it is outside this repository.**
   - It answers every origin (CORS `*`) and puts the visitor's name, email and message into an HTML email without escaping them.
   - If it is reachable from the internet, anyone can send HTML-formatted mail to relations@ through it.
   - Fix: escape the fields, and accept calls only through the service binding, for example by turning off its public route and workers.dev URL.
2. **The website Worker's own handling.**
   - Admin responses now carry `X-Robots-Tag: noindex`.
   - Restricted subdomains never serve content.
   - The enquiry API rejects anything that is not JSON.
   - A successful build was not treated as proof of security. These are the specific checks that were tested.

## Environment change made during this work

- The build environment's network allowlist now includes lunaneleholdings.com and its subdomains, approved in two prompts.
- This was used for read-only checks of the live site. It changes nothing in Cloudflare.

## Rollback

See `docs/OPERATIONS.md`. Either use Cloudflare's Deployments → Rollback, or run `git revert -m 1 <merge>` on `main`. The pre-upgrade commit is `11b3207`.
