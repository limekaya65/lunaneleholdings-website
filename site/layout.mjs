import { SITE, PRIMARY_EMAIL, SUBSIDIARIES, ICONS, SOCIAL, COMPANY_CHOICES } from "./data.mjs";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

// Short content hashes for cache-busting: the stylesheet and script can be cached for a long time,
// and a changed file gets a new URL.
const ver = (rel) => createHash("sha256").update(readFileSync(new URL("../public" + rel, import.meta.url))).digest("hex").slice(0, 10);
const CSS_V = ver("/assets/site.css"), JS_V = ver("/app.js");

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);


// The group's identity for search engines, on every page (facts from site/data.mjs only).
export const orgLd = {
  "@context": "https://schema.org", "@type": "Organization", "@id": SITE.origin + "/#organization",
  name: "Lunanele Holdings", legalName: SITE.legalName, url: SITE.origin + "/",
  logo: { "@type": "ImageObject", url: SITE.origin + "/logo.jpg", width: 256, height: 256 }, image: SITE.origin + SITE.shareImage,
  description: "Diversified South African holding company with five subsidiaries in agribusiness, infrastructure, technology, capital and financial-markets research.",
  foundingDate: SITE.founded, identifier: { "@type": "PropertyValue", propertyID: "CIPC registration number", value: SITE.cipc },
  email: PRIMARY_EMAIL, telephone: SITE.phoneE164,
  address: { "@type": "PostalAddress", streetAddress: SITE.addressParts.street, addressLocality: SITE.addressParts.city, addressRegion: SITE.addressParts.region, postalCode: SITE.addressParts.postcode, addressCountry: "ZA" },
  areaServed: { "@type": "Country", name: "South Africa" },
  founder: { "@type": "Person", name: SITE.founder.name, jobTitle: "Founder and Executive Chairperson" },
  contactPoint: [{ "@type": "ContactPoint", contactType: "corporate relations", email: PRIMARY_EMAIL, telephone: SITE.phoneE164, areaServed: "ZA", availableLanguage: ["English"] }],
  sameAs: SOCIAL.map((x) => x.url),
  subOrganization: SUBSIDIARIES.filter((s) => s.publicFacing).map((s) => ({ "@type": "Organization", name: s.name, url: SITE.origin + s.path, description: s.summary,
    ...(s.logoFull ? { logo: SITE.origin + s.logoFull } : {}), ...(s.cipc ? { identifier: { "@type": "PropertyValue", propertyID: "CIPC registration number", value: s.cipc } } : {}) })),
};

export const NAV = [
  { title: "The Group", links: [["About Lunanele Holdings", "/about/"], ["Founder and leadership", "/leadership/"], ["Group structure", "/group-structure/"], ["Corporate strategy", "/strategy/"], ["Investor and institutional relations", "/investors/"], ["Strategic partnerships", "/partnerships/"], ["Stakeholder relations", "/stakeholders/"]] },
  { title: "Subsidiaries", links: [["All subsidiaries", "/subsidiaries/"], ...SUBSIDIARIES.map((s) => [s.name, s.path])] },
  { title: "Products and services", links: [["Products", "/products/"], ["Free security check", "/security"], ["Customer support", "/support/"], ["Procurement and suppliers", "/procurement/"]] },
  { title: "Governance", links: [["Corporate governance", "/governance/"], ["Regulatory compliance", "/compliance/"], ["Documents and publications", "/documents/"], ["Privacy centre", "/privacy-centre/"], ["POPIA information", "/popia/"], ["PAIA information", "/paia/"], ["Website terms of use", "/website-terms/"]] },
  { title: "News and media", links: [["Communications centre", "/communications/"], ["Media centre", "/media/"], ["Corporate announcements", "/announcements/"]] },
  { title: "Careers", links: [["Careers portal", "/careers/"], ["Internships and traineeships", "/careers/traineeships/"]] },
  { title: "Contact and reporting", links: [["Contact directory", "/contact/"], ["Report a concern", "/report/"], ["Whistleblowing", "/report/whistleblowing/"], ["Data breach reporting", "/report/data-breach/"], ["Security and abuse", "/report/security/"], ["Fraud and impersonation", "/fraud-awareness/"]] },
];

const PRIMARY = [["Group", "/about/"], ["Subsidiaries", "/subsidiaries/"], ["Products", "/products/"], ["Governance", "/governance/"], ["Media", "/media/"], ["Careers", "/careers/"]];

export const icon = (key, label = "") =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"${label ? ` aria-label="${esc(label)}"` : ""} stroke-linecap="round" stroke-linejoin="round">${ICONS[key] || ICONS.holdings}</svg>`;

// Subsidiary identity: the original logo when the file is present, otherwise the name only
// with a neutral pictogram (clearly not a logo). Never a generated replacement logo.
export const wordmark = (s, small = true) => `<div class="wordmark"><span class="mark">${s.logo ? `<img src="${esc(s.logo)}" alt="${esc(s.name)} logo" width="46" height="46">` : icon(s.id)}</span><span class="name">${esc(s.name)}${small ? `<small>${esc(s.sector)}</small>` : ""}</span></div>`;

export function crumbs(trail) {
  if (!trail || !trail.length) return "";
  const parts = [`<a href="/">Home</a>`, ...trail.map(([t, h], i) => (h && i < trail.length - 1 ? `<a href="${h}">${esc(t)}</a>` : `<span aria-current="page" style="margin:0;color:var(--text)">${esc(t)}</span>`))];
  return `<nav class="crumbs wrap" aria-label="Breadcrumb">${parts.join('<span aria-hidden="true">/</span>')}</nav>`;
}

// Header/footer identity: a subsidiary page with its own original logo shows that logo and name;
// every other page (and a subsidiary without a supplied logo) shows Lunanele Holdings.
const brandLink = (b, tagline) => b && b.logo
  ? `<a class="brand" href="${b.path}"><img src="${esc(b.logo)}" alt="" width="40" height="40"><span><b>${esc(b.name)}</b><small>A Lunanele Holdings company</small></span></a>`
  : `<a class="brand" href="/"><img src="/assets/logo-96.jpg" alt="" width="40" height="40"><span><b>Lunanele Holdings</b><small>${tagline}</small></span></a>`;

export function page({ path, title, description, ogDescription, body, trail, jsonld, noindex = false, ogType = "website", fullTitle, brand }) {
  const sub = brand && brand.logo ? brand : null;
  const url = SITE.origin + path;
  const docTitle = fullTitle || (path === "/" ? title : `${title} | Lunanele Holdings`);
  const ld = [
    { "@context": "https://schema.org", "@type": "WebPage", "@id": url + "#webpage", url, name: docTitle, description, inLanguage: "en-ZA", isPartOf: { "@id": SITE.origin + "/#website" }, publisher: { "@id": SITE.origin + "/#organization" },
      ...(trail && trail.length ? { breadcrumb: { "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ...trail].map(([n, h], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE.origin + (h || path) })) } } : {}) },
    orgLd,
    ...(jsonld || []),
  ];
  // Link previews (WhatsApp, LinkedIn, Facebook, X): a 1200 x 630 card made from the company's own logo.
  const share = sub && sub.share ? { src: sub.share, alt: `${sub.name}: ${sub.sector}` } : { src: SITE.shareImage, alt: "Lunanele Holdings logo, a gold mountain peak, beside the words Diversified South African holding company" };
  const ogDesc = ogDescription || description;
  const current = (h) => (path === h || (h !== "/" && path.startsWith(h)) ? ' aria-current="page"' : "");
  return `<!DOCTYPE html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(docTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex, follow">\n' : ""}<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#050c1f">
${SITE.ga4 ? `<meta name="ga4-id" content="${SITE.ga4}">\n` : ""}<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${sub ? esc(sub.name) : "Lunanele Holdings"}">
<meta property="og:locale" content="en_ZA">
<meta property="og:title" content="${esc(docTitle)}">
<meta property="og:description" content="${esc(ogDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.origin}${share.src}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(share.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(docTitle)}">
<meta name="twitter:description" content="${esc(ogDesc)}">
<meta name="twitter:image" content="${SITE.origin}${share.src}">
<meta name="twitter:image:alt" content="${esc(share.alt)}">
<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/playfair-display-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${CSS_V}">
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld).replace(/</g, "\\u003c")}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="topbar"><div class="wrap"><span>${esc(SITE.legalName)}<span class="hide-sm"> · CIPC Reg. ${SITE.cipc} · Rustenburg, South Africa</span></span><span class="hide-sm"><a href="/fraud-awareness/">Beware of impersonation</a></span></div></div>
<header class="site">
  <div class="wrap">
    ${brandLink(sub, "Diversified South African group")}
    <nav class="primary" aria-label="Main">
      ${PRIMARY.map(([t, h]) => `<a href="${h}"${current(h)}>${t}</a>`).join("")}
      <details class="menu">
        <summary aria-label="Open the site menu"><span class="bars" aria-hidden="true"></span>Menu</summary>
        <div class="mega">${NAV.map((g) => `<div><h4>${esc(g.title)}</h4><ul>${g.links.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul></div>`).join("")}</div>
      </details>
      <a class="btn cta" href="/contact/">Contact</a>
    </nav>
  </div>
</header>
${crumbs(trail)}
<main id="main">
${body}
</main>
<footer class="site">
  <div class="wrap">
    <div class="cols">
      <div>
        ${brandLink(sub, "Built by grace and purpose")}
        <p style="margin-top:14px">${esc(SITE.address)}</p>
        <p><a href="mailto:${PRIMARY_EMAIL}" style="color:var(--gold2)">${PRIMARY_EMAIL}</a><br><a href="${SITE.whatsapp}" target="_blank" rel="noopener" style="color:var(--gold2)">WhatsApp ${SITE.phone}</a></p>
        <p class="social">Follow us: ${SOCIAL.map((x) => `<a href="${x.url}" target="_blank" rel="noopener" aria-label="Lunanele Holdings on ${x.network}" style="color:var(--gold2)">${x.network}</a>`).join(" · ")}</p>
      </div>
      ${[NAV[0], NAV[1], NAV[3], { title: "Contact and media", links: [...NAV[6].links.slice(0, 2), ["Media centre", "/media/"], ["Careers", "/careers/"], ["Procurement", "/procurement/"], ["Customer support", "/support/"]] }].map((g) => `<div><h4>${esc(g.title)}</h4><ul>${g.links.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul></div>`).join("")}
    </div>
    <div class="legal">
      <span>© 2026 ${esc(SITE.legalName)} · CIPC Reg. ${SITE.cipc} · Republic of South Africa</span>
      <span><a href="/privacy-centre/">Privacy</a> · <a href="/paia/">PAIA</a> · <a href="/website-terms/">Terms of use</a> · <a href="/fraud-awareness/">Fraud awareness</a> · <a href="/sitemap.xml">Sitemap</a>${SITE.ga4 ? ' · <a href="#" id="consent-reset">Analytics choice</a>' : ""}</span>
    </div>
  </div>
</footer>
${SITE.ga4 ? `<div class="consent" id="consent" hidden role="dialog" aria-label="Analytics consent">
  <p>May we use Google Analytics to count visits and see which pages help people reach us? No advertising, no selling of data. <a href="/privacy-centre/#analytics" style="color:var(--gold2)">Details</a></p>
  <div><button class="btn" type="button" data-consent="yes">Allow</button><button class="btn ghost" type="button" data-consent="no">No thanks</button></div>
</div>` : ""}
<a class="wa" href="${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="Chat with Lunanele Holdings on WhatsApp">
  <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm0-21.6A11.8 11.8 0 0 0 1.9 18l-1.7 6 6.2-1.6A11.8 11.8 0 1 0 12 .2z"/></svg>
</a>
<script src="/app.js?v=${JS_V}" defer></script>
</body>
</html>
`;
}

// Standard enquiry form. `source` tells the team which page it came from; `topics` lists choices.
// Sensitive reports (whistleblowing, data breaches) never use this form.
// The company choice shows only on the group-wide forms; on a company's own page the page decides.
const COMPANY_FORMS = new Set(["home", "contact", "partnerships", "stakeholders", "investors", "procurement"]);
export function enquiryForm({ source, topics, heading = "Send an enquiry", note = "", company = COMPANY_FORMS.has(source) }) {
  return `<form class="enquiry" novalidate aria-label="${esc(heading)}">
      <h3 style="font-family:var(--serif);font-weight:500;font-size:1.35rem">${esc(heading)}</h3>
      ${note ? `<p class="small muted">${note}</p>` : ""}
      <label>Full name<input name="name" autocomplete="name" required maxlength="120"></label>
      <label>Email<input name="email" type="email" autocomplete="email" required maxlength="200"></label>
      <label>Organisation (optional)<input name="organisation" autocomplete="organization" maxlength="160"></label>
      ${company ? `<label>Which company is this for?<select name="company">${COMPANY_CHOICES.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join("")}</select></label>` : ""}
      <label>I'm reaching out about<select name="topic">${topics.map((t) => `<option>${esc(t)}</option>`).join("")}</select></label>
      <label>Message<textarea name="message" required maxlength="4000" placeholder="A few lines on who you are and what you have in mind. Please do not include ID numbers, banking details or health information."></textarea></label>
      <input type="hidden" name="source" value="${esc(source)}">
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <input type="hidden" name="opened" value="">
      <label class="check"><input type="checkbox" name="consent" value="yes" required><span>I have read the <a href="/privacy-centre/#enquiries" style="color:var(--gold2)">privacy notice</a>. Lunanele may use these details to reply to me.</span></label>
      <button class="btn" type="submit">Send enquiry →</button>
      <p class="form-status" role="status" aria-live="polite"></p>
    </form>`;
}
