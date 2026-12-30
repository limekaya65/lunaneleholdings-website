import { EMAILS, email, PRIMARY_EMAIL, SITE, STATUS } from "./data.mjs";
import { esc, enquiryForm } from "./layout.mjs";

// Line motifs drawn inside the glass panels (gold outlines, drawn on when the page opens).
export const MOTIF = {
  core: '<rect x="230" y="70" width="140" height="100" rx="10"/><path d="M230 100h140M260 70v100"/><path d="M280 125h70M280 145h50"/>',
  shield: '<path d="M300 55l62 22v44c0 38-27 61-62 70-35-9-62-32-62-70V77z"/><path d="M276 120l17 17 34-34"/>',
  radar: '<circle cx="300" cy="120" r="70"/><circle cx="300" cy="120" r="44"/><circle cx="300" cy="120" r="18"/><path d="M300 120l52-38"/>',
  eye: '<path d="M210 120c30-45 150-45 180 0-30 45-150 45-180 0z"/><circle cx="300" cy="120" r="26"/>',
  devices: '<rect x="215" y="70" width="120" height="80" rx="6"/><path d="M200 165h150"/><rect x="350" y="85" width="48" height="80" rx="7"/>',
  doc: '<path d="M250 50h80l40 40v100H250z"/><path d="M330 50v40h40M275 120h70M275 145h70M275 170h45"/>',
  flow: '<rect x="200" y="95" width="60" height="50" rx="6"/><rect x="340" y="60" width="60" height="50" rx="6"/><rect x="340" y="130" width="60" height="50" rx="6"/><path d="M260 120h40v-35h40M300 120v35h40"/>',
  leaf: '<path d="M300 190v-80"/><path d="M300 110c0-40 30-60 70-60 0 40-30 60-70 60z"/><path d="M300 130c0-34-26-52-60-52 0 34 26 52 60 52z"/><path d="M240 190h120"/>',
  solar: '<path d="M215 185l28-72h114l28 72z"/><path d="M229 149h142M272 113l-10 72M300 113v72M328 113l10 72"/><circle cx="372" cy="66" r="16"/><path d="M372 38v-8M400 66h8M392 46l6-6"/>',
  candles: '<path d="M250 62v116M300 52v106M350 72v96"/><rect x="238" y="88" width="24" height="56" rx="3"/><rect x="288" y="74" width="24" height="52" rx="3"/><rect x="338" y="96" width="24" height="44" rx="3"/><path d="M220 188h160"/>',
  map: '<path d="M210 70l60-20 60 20 60-20v130l-60 20-60-20-60 20z"/><path d="M270 50v130M330 70v130"/><circle cx="300" cy="115" r="9"/>',
  mail: '<rect x="220" y="70" width="160" height="110" rx="8"/><path d="M220 80l80 55 80-55"/>',
  media: '<rect x="215" y="65" width="170" height="115" rx="8"/><path d="M285 100v45l40-22z"/>',
  grid: '<rect x="220" y="60" width="70" height="55" rx="6"/><rect x="310" y="60" width="70" height="55" rx="6"/><rect x="220" y="130" width="70" height="55" rx="6"/><rect x="310" y="130" width="70" height="55" rx="6"/>',
  check: '<circle cx="300" cy="120" r="66"/><path d="M268 122l22 22 44-44"/>',
  cal: '<rect x="225" y="65" width="150" height="120" rx="8"/><path d="M225 95h150M260 55v20M340 55v20M255 125h20M290 125h20M325 125h20M255 155h20M290 155h20"/>',
  build: '<path d="M210 190h180M240 190V95l60-35 60 35v95"/><path d="M285 190v-45h30v45"/>',
  chart: '<path d="M215 185h170M215 185V60"/><path d="M230 165l40-40 35 25 60-65"/><path d="M345 85h20v20"/>',
};

// A living glass visual: drifting coloured light behind a frosted-glass panel, floating glass orbs,
// a light sweep and a gold motif that draws itself on. Pure CSS animation (see .glass-stage in
// site.css); app.js only adds a pointer light on desktops and pauses it off-screen.
// tint: agri | infra | tech | capital | fx. photo: optional real photograph (self-hosted, licensed)
// shown under the light, with photoAlt describing it.
export const glassStage = ({ motif = "grid", tint = "tech", alt, photo, photoAlt }) => {
  const lines = (MOTIF[motif] || MOTIF.grid).replace(/<(path|rect|circle)\b/g, '<$1 pathLength="1"');
  const label = photo ? `${photoAlt}. ${alt}` : alt;
  return `<div class="glass-stage t-${tint}" role="img" aria-label="${esc(label)}">${photo ? `<img class="gs-photo" src="${esc(photo)}" alt="" width="1600" height="1000" loading="eager">` : ""}<span class="gs-aura a1"></span><span class="gs-aura a2"></span><span class="gs-aura a3"></span><span class="gs-grid"></span><span class="gs-orb o1"></span><span class="gs-orb o2"></span><span class="gs-orb o3"></span><span class="gs-pane"><svg class="gs-motif" viewBox="190 30 220 180" aria-hidden="true" focusable="false"><g>${lines}</g></svg><span class="gs-sheen"></span></span></div>`;
};

// Soft moving light behind every page heading (decorative). The homepage also gets floating glass.
const heroLight = (home) => `<div class="hero-light" aria-hidden="true"><span></span><span></span><span></span></div>${home ? `<div class="hero-glass" aria-hidden="true"><span class="o1"></span><span class="o2"></span><span class="o3"></span><span class="o4"></span></div>` : ""}`;

export const hero = ({ eyebrow, title, lead, ctas = [], glass, facts, home = false }) => `
<header class="hero${home ? " home" : ""}">
  ${heroLight(home)}
  <div class="wrap${glass ? " grid2" : ""}">
    <div>
      <p class="eyebrow">${esc(eyebrow)}</p>
      <h1>${title}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ""}
      ${ctas.length ? `<div class="ctas">${ctas.map(([t, h, ghost]) => `<a class="btn${ghost ? " ghost" : ""}" href="${h}">${t}</a>`).join("")}</div>` : ""}
      ${facts ? `<div class="facts">${facts.map(([b, s]) => `<div><b>${b}</b>${s}</div>`).join("")}</div>` : ""}
    </div>
    ${glass ? `<div>${glassStage(glass)}</div>` : ""}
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
