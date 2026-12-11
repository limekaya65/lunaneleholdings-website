// Creates the Cloudflare Email Routing rules for the 38-address departmental register.
// Safe by default: without --apply it only prints what it would do. It never deletes or edits a
// rule that already exists for an address (it reports it instead), and never touches MX/DNS.
//
// Usage (Node 20+, from the repository root):
//   CF_API_TOKEN=...            token with "Zone > Email Routing Rules > Edit" for lunaneleholdings.com
//   CF_ZONE_ID=...              the lunaneleholdings.com zone ID (dashboard → Overview, right column)
//   GROUP_INBOX=...             verified destination for all departmental addresses
//   CONFIDENTIAL_INBOX=...      verified destination for whistleblowing@ and databreach@ ONLY
//   node scripts/email-routing.mjs            # dry run
//   node scripts/email-routing.mjs --apply    # create the missing rules
//
// Both inboxes must first be added and verified under Email Routing → Destination addresses;
// Cloudflare keeps a rule disabled until its destination is verified.
import { readFileSync } from "node:fs";

const APPLY = process.argv.includes("--apply");
const LEGACY = process.argv.includes("--include-legacy"); // also office@, communications@, stakeholders@, trainees@, popia@, paia@, abuse@
const { CF_API_TOKEN, CF_ZONE_ID, GROUP_INBOX, CONFIDENTIAL_INBOX } = process.env;
for (const [k, v] of Object.entries({ CF_API_TOKEN, CF_ZONE_ID, GROUP_INBOX, CONFIDENTIAL_INBOX })) {
  if (!v) { console.error(`Missing ${k}`); process.exit(2); }
}
if (GROUP_INBOX.toLowerCase() === CONFIDENTIAL_INBOX.toLowerCase()) {
  console.error("CONFIDENTIAL_INBOX must be different from GROUP_INBOX."); process.exit(2);
}

const { mailboxes } = JSON.parse(readFileSync(new URL("../site/routing.json", import.meta.url), "utf8"));
const api = async (path, init = {}) => {
  const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/email/routing${path}`, {
    ...init, headers: { Authorization: `Bearer ${CF_API_TOKEN}`, "Content-Type": "application/json" },
  });
  const body = await res.json();
  if (!body.success) throw new Error(`${init.method || "GET"} ${path}: ${JSON.stringify(body.errors)}`);
  return body;
};

const existing = new Map();
for (let page = 1; ; page++) {
  const { result, result_info } = await api(`/rules?per_page=50&page=${page}`);
  for (const r of result) for (const m of r.matchers || []) if (m.type === "literal" && m.field === "to") existing.set(m.value.toLowerCase(), r);
  if (!result_info || page >= Math.ceil(result_info.total_count / result_info.per_page)) break;
}

let created = 0, present = 0, mismatched = 0;
for (const [local, box] of Object.entries(mailboxes).filter(([, b]) => b.register || LEGACY)) {
  const address = `${local}@lunaneleholdings.com`;
  const dest = box.confidential ? CONFIDENTIAL_INBOX : GROUP_INBOX;
  const rule = existing.get(address);
  if (rule) {
    const targets = (rule.actions || []).flatMap((a) => a.value || []);
    const ok = targets.length === 1 && targets[0].toLowerCase() === dest.toLowerCase();
    if (!ok) mismatched++;
    present++;
    console.log(`${ok ? "OK      " : "CHECK   "} ${address} → ${targets.join(", ") || rule.actions?.[0]?.type}${rule.enabled ? "" : " (disabled)"}`);
    continue;
  }
  console.log(`${APPLY ? "CREATE  " : "WOULD ADD"} ${address} → ${box.confidential ? "[confidential inbox]" : "[group inbox]"}  (${box.dept})`);
  if (APPLY) {
    await api("/rules", { method: "POST", body: JSON.stringify({
      name: `${box.dept} (${local}@)`, enabled: true,
      matchers: [{ type: "literal", field: "to", value: address }],
      actions: [{ type: "forward", value: [dest] }],
    }) });
    created++;
  }
}
console.log(`\n${present} already routed (${mismatched} need a look), ${APPLY ? `${created} created` : "dry run, nothing changed"}.`);
if (mismatched) console.log("CHECK lines point somewhere other than the expected inbox. Fix them in the dashboard; this script never edits existing rules.");
