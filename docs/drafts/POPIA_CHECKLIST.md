# POPIA compliance checklist: Lunanele Holdings

**Working list for the Information Officer, prepared 11 December 2026.**

- "Done" means it is visible in the website, systems or repositories.
- "Open" means a person must do it or confirm it.

This is not legal advice.

| # | Requirement | Status | Evidence or next step |
|---|---|---|---|
| 1 | Information Officer in place (head of the body by default) and registered with the Information Regulator | **Open** | Register or confirm on the Regulator's eServices portal; record the date |
| 2 | Deputy Information Officer designated in writing, if needed | **Open** | Decide; written designation |
| 3 | PAIA/POPIA manual (s51 PAIA) published | **Open** | Draft: `docs/drafts/PAIA_MANUAL_DRAFT.md`. Approve, complete the bracketed items, publish at /paia/ |
| 4 | Website privacy notice (s18 notification) | Done, awaiting approval | /privacy-centre/ v1.0; needs the director's or Information Officer's sign-off |
| 5 | Consent before analytics cookies | Done | Google Analytics loads only after "Allow"; "No thanks" is kept |
| 6 | No third-party data sent before consent | Done on branch | Fonts now served by the site itself (branch `claude/site-audit-fixes`). The live site still loads Google Fonts until that branch is merged |
| 7 | Enquiry forms collect the minimum and ask for consent | Done | Consent box required; honeypot; stored in D1 |
| 8 | Retention periods defined and applied | **Open** | Decide how long enquiries, candidate details and logs are kept, then add a deletion routine |
| 9 | Data subject request procedure (access, correction, deletion, objection) | Partly done | Described on /popia/; needs an internal log and the 30-day response process |
| 10 | Operator agreements (s21) with processors | **Open** | Record the terms accepted with Cloudflare and Google Workspace; check that each covers POPIA-style security duties |
| 11 | Cross-border transfers (s72) | **Open** | Record the basis for Cloudflare and Google processing outside South Africa |
| 12 | Security safeguards (s19) | Partly done | Admin sign-in with lockout and audit log; HTTPS and security headers. Open: deploy the hardened `lunanele-email` (`ops/lunanele-email/`), confirm the Access setup, review who has admin accounts |
| 13 | Breach notification process (s22) | Partly done | Reporting channel on /report/data-breach/. Need an internal runbook covering who assesses, who notifies the Regulator and the people affected, and timelines |
| 14 | Confidential reports kept from general systems and AI | Done | The enquiry API refuses whistleblowing and breach topics; LunaCore forwarding excludes careers, privacy, fraud and security |
| 15 | Special personal information and children's information | **Open** | Confirm none is collected; if it is, find a lawful basis |
| 16 | Direct marketing (s69) | **Open** | Confirm there is no unsolicited electronic marketing, or set up opt-in records |
| 17 | Staff awareness | **Open** | Short POPIA briefing for anyone with admin or mailbox access |
| 18 | Yearly review | **Open** | Diarise a review of this list and the manual |
