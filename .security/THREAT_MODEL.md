# Threat model: Corporate website (`lunaneleholdings-website`)

Date: 2026-12-19. Written from the code and the 2026-12-18 audit; live hosting was not inspected.

- **Assets:** Public site, enquiries in D1, admin token.
- **Who could attack or misuse it:** Visitors; bots; whoever holds the admin token.
- **Entry points:** Cloudflare Worker routes; static assets; admin API.
- **Trust boundaries:** Internet to Worker; Worker to D1.

| Category (STRIDE) | Threat | Control in the code (finding ID) |
|---|---|---|
| Spoofing | Guessing the admin token by timing | Constant-time compare, Bearer scheme (WS-02). |
| Information disclosure | Preview URLs bypassing the WAF | workers_dev and preview_urls off. |

Review this when a new entry point, integration or role is added. Open items are in
the group private security report.
