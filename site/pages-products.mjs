import { SITE, PRODUCTS } from "./data.mjs";
import { esc } from "./layout.mjs";
import { hero, band, list, contactBlock } from "./parts.mjs";

// Illustration panels (clearly illustrative, not screenshots). One motif per product family.
const MOTIF = {
  core: '<rect x="230" y="70" width="140" height="100" rx="10"/><path d="M230 100h140M260 70v100"/><path d="M280 125h70M280 145h50"/>',
  shield: '<path d="M300 55l62 22v44c0 38-27 61-62 70-35-9-62-32-62-70V77z"/><path d="M276 120l17 17 34-34"/>',
  radar: '<circle cx="300" cy="120" r="70"/><circle cx="300" cy="120" r="44"/><circle cx="300" cy="120" r="18"/><path d="M300 120l52-38"/>',
  eye: '<path d="M210 120c30-45 150-45 180 0-30 45-150 45-180 0z"/><circle cx="300" cy="120" r="26"/>',
  devices: '<rect x="215" y="70" width="120" height="80" rx="6"/><path d="M200 165h150"/><rect x="350" y="85" width="48" height="80" rx="7"/>',
  doc: '<path d="M250 50h80l40 40v100H250z"/><path d="M330 50v40h40M275 120h70M275 145h70M275 170h45"/>',
  flow: '<rect x="200" y="95" width="60" height="50" rx="6"/><rect x="340" y="60" width="60" height="50" rx="6"/><rect x="340" y="130" width="60" height="50" rx="6"/><path d="M260 120h40v-35h40M300 120v35h40"/>',
  leaf: '<path d="M300 190v-80"/><path d="M300 110c0-40 30-60 70-60 0 40-30 60-70 60z"/><path d="M300 130c0-34-26-52-60-52 0 34 26 52 60 52z"/>',
  map: '<path d="M210 70l60-20 60 20 60-20v130l-60 20-60-20-60 20z"/><path d="M270 50v130M330 70v130"/><circle cx="300" cy="115" r="9"/>',
  mail: '<rect x="220" y="70" width="160" height="110" rx="8"/><path d="M220 80l80 55 80-55"/>',
  media: '<rect x="215" y="65" width="170" height="115" rx="8"/><path d="M285 100v45l40-22z"/>',
  grid: '<rect x="220" y="60" width="70" height="55" rx="6"/><rect x="310" y="60" width="70" height="55" rx="6"/><rect x="220" y="130" width="70" height="55" rx="6"/><rect x="310" y="130" width="70" height="55" rx="6"/>',
  check: '<circle cx="300" cy="120" r="66"/><path d="M268 122l22 22 44-44"/>',
  cal: '<rect x="225" y="65" width="150" height="120" rx="8"/><path d="M225 95h150M260 55v20M340 55v20M255 125h20M290 125h20M325 125h20M255 155h20M290 155h20"/>',
  build: '<path d="M210 190h180M240 190V95l60-35 60 35v95"/><path d="M285 190v-45h30v45"/>',
  chart: '<path d="M215 185h170M215 185V60"/><path d="M230 165l40-40 35 25 60-65"/><path d="M345 85h20v20"/>',
};
export const illo = (kind, label) => `<svg viewBox="0 0 600 240" role="img" aria-label="Illustration: ${esc(label)}" class="scene" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-${kind}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1630"/><stop offset="1" stop-color="#111f3f"/></linearGradient><pattern id="p-${kind}" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#d4b878" stroke-opacity=".07"/></pattern></defs><rect width="600" height="240" fill="url(#g-${kind})"/><rect width="600" height="240" fill="url(#p-${kind})"/><g fill="none" stroke="#d4b878" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${MOTIF[kind] || MOTIF.grid}</g></svg>`;

const sorted = [...PRODUCTS];

const productCard = (p) => `<div class="card link"><div class="tags"><span class="tag">${esc(p.category)}</span></div><h3 style="margin-top:8px"><a href="/products/${p.id}/">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p><a class="more" href="/products/${p.id}/">Product details →</a></div>`;

const catalogue = {
  path: "/products/", title: "Products", trail: [["Products", "/products/"]],
  description: "Products from Lunanele Innovation Technology that South African organisations can use today, starting with the Luna Cybersecurity System and its free external security check.",
  jsonld: [{ "@context": "https://schema.org", "@type": "ItemList", name: "Lunanele technology products", itemListElement: sorted.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE.origin}/products/${p.id}/` })) }],
  body: () => `${hero({ eyebrow: "Lunanele Innovation Technology", title: "Products.", lead: "Software that South African organisations can use today." })}
${band(`<div class="grid">${sorted.map(productCard).join("")}</div>`, { eyebrow: "Available now", title: "Our products", id: "live" })}
${contactBlock({ source: "products", topics: ["Product demonstration or quote", "Partnership or reseller", "Support", "Something else"], title: "Ask about a product", subject: "Product enquiry" })}`,
};

const productPage = (p) => ({
  path: `/products/${p.id}/`, title: `${p.name} | Lunanele Technology`, fullTitle: `${p.name} | Lunanele Technology`,
  trail: [["Products", "/products/"], [p.name, `/products/${p.id}/`]],
  description: `${p.name}: ${p.summary} A product of Lunanele Innovation Technology.`.slice(0, 300),
  jsonld: [{ "@context": "https://schema.org", "@type": "SoftwareApplication", name: p.name, applicationCategory: "BusinessApplication", description: p.summary, url: `${SITE.origin}/products/${p.id}/`, publisher: { "@id": SITE.origin + "/#organization" } }],
  body: () => `${hero({ eyebrow: `${p.category} · Lunanele Innovation Technology`, title: esc(p.name), lead: esc(p.summary), scene: null,
    ctas: [...(p.link ? [[`${esc(p.linkLabel || "Open")} →`, p.link]] : []), ["Request a demonstration", "#contact", !!p.link]] })}
${band(`<div class="grid two" style="align-items:start">
  <div>${illo(p.illo, p.name)}<p class="small muted" style="margin-top:8px">Illustration. Not a screenshot of the product.</p></div>
  <div class="prose"><h3 style="margin-top:0">The problem it addresses</h3><p>${esc(p.problem)}</p><h3>Features</h3>${list(p.features.map(esc))}</div>
</div>`, { eyebrow: "Overview", title: "What it does" })}
${band(`<div class="grid two" style="align-items:start">
  <div class="prose"><h3 style="margin-top:0">Who it is for</h3>${list(p.customers.map(esc))}</div>
  <div class="prose"><h3 style="margin-top:0">Privacy</h3><p>${esc(p.privacy)} <a href="/privacy-centre/">Privacy centre</a></p><h3>Support</h3><p>Customers can get help through <a href="/support/">customer support</a>.</p></div>
</div>`, { alt: true, eyebrow: "Details", title: "Who it is for" })}
${contactBlock({ source: `product:${p.id}`, topics: ["Demonstration or quote", "Partnership or reseller", "Support", "Something else"], title: "Request a demonstration or quote", subject: p.name })}`,
});

export default [catalogue, ...PRODUCTS.map(productPage)];
