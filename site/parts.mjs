import { EMAILS, email, PRIMARY_EMAIL, SITE, STATUS } from "./data.mjs";
import { esc, enquiryForm } from "./layout.mjs";

export const hero = ({ eyebrow, title, lead, ctas = [], scene, sceneAlt, facts, home = false }) => `
<header class="hero${home ? " home" : ""}">
  <div class="wrap${scene ? " grid2" : ""}">
    <div>
      <p class="eyebrow">${esc(eyebrow)}</p>
      <h1>${title}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ""}
      ${ctas.length ? `<div class="ctas">${ctas.map(([t, h, ghost]) => `<a class="btn${ghost ? " ghost" : ""}" href="${h}">${t}</a>`).join("")}</div>` : ""}
      ${facts ? `<div class="facts">${facts.map(([b, s]) => `<div><b>${b}</b>${s}</div>`).join("")}</div>` : ""}
    </div>
    ${scene ? `<div><img class="scene" src="${scene}" alt="${esc(sceneAlt)}" width="1200" height="380" loading="eager"></div>` : ""}
  </div>
</header>`;

export const band = (inner, { id, alt = false, eyebrow, title, lead } = {}) => `
<section class="band${alt ? " alt" : ""}"${id ? ` id="${id}"` : ""}>
  <div class="wrap">
    ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ""}${title ? `<h2>${title}</h2>` : ""}${lead ? `<p class="lead">${lead}</p>` : ""}
    ${inner}
  </div>
</section>`;

export const cards = (items, cls = "") => `<div class="grid ${cls}">${items.map((c) => `<div class="card${c.href ? " link" : ""}">${c.top || ""}${c.title ? `<h3>${c.href ? `<a href="${c.href}">${c.title}</a>` : c.title}</h3>` : ""}${c.tags || ""}<p>${c.text}</p>${c.extra || ""}${c.href && c.more !== false ? `<a class="more" href="${c.href}">${c.more || "Read more"} →</a>` : ""}</div>`).join("")}</div>`;

export const list = (items) => `<ul class="list-check">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
export const note = (html, kind = "") => `<div class="note${kind ? " " + kind : ""}">${html}</div>`;

export const statusTag = (s) => `<span class="tag ${STATUS[s].cls}">${STATUS[s].label}</span>`;

// How a mandate email identity is shown. Verified → a working mailto. Unverified → its purpose and
// where to write meanwhile (relations@). Confidential and unverified → no address at all.
export function emailLine(local, subject) {
  const e = EMAILS.find((x) => x.local === local);
  if (!e) return "";
  if (e.verified) return `<a class="mail" href="mailto:${email(local)}">${email(local)}</a>`;
  if (e.confidential) return `<span class="pending">The dedicated confidential channel is not yet open. See the instructions on this page.</span>`;
  return `<span class="pending">The ${esc(e.purpose.toLowerCase())} mailbox is being activated. Until then, write to <a class="mail" href="mailto:${PRIMARY_EMAIL}?subject=${encodeURIComponent(subject || e.purpose)}">${PRIMARY_EMAIL}</a> with the subject “${esc(subject || e.purpose)}”.</span>`;
}

export const contactBlock = ({ source, topics, heading, title = "Start a conversation", lead = "Every enquiry is read by a person and handled in confidence. We aim to reply within five business days.", mailLocal = "relations", subject }) =>
  band(`<div class="contact">
    <div>
      <p class="eyebrow">Contact</p>
      <h2>${title}</h2>
      <p class="lead">${lead}</p>
      <div class="alt">
        <div><small>Email</small>${emailLine(mailLocal, subject)}</div>
        <div><small>WhatsApp</small><a href="${SITE.whatsapp}?text=${encodeURIComponent("Hello, I'm reaching out from the Lunanele Holdings website.")}" target="_blank" rel="noopener">${SITE.phone}</a></div>
        <div><small>Address</small>${esc(SITE.address)}</div>
      </div>
    </div>
    ${enquiryForm({ source, topics, heading })}
  </div>`, { id: "contact", alt: true });

export const table = (head, rows) => `<div class="tablewrap"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

export const fmtDate = (iso) => (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(iso + "T00:00:00Z").toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : iso);
