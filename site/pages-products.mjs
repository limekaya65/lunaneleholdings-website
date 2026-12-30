import { SITE, PRODUCTS } from "./data.mjs";
import { esc } from "./layout.mjs";
import { hero, band, list, contactBlock, glassStage } from "./parts.mjs";

// Illustration panels (clearly illustrative, not screenshots): a living glass panel with one motif
// per product family.
export const illo = (kind, label) => glassStage({ motif: kind, tint: "tech", alt: `Illustration: ${label}, shown as a moving frosted-glass panel` });

const sorted = [...PRODUCTS];

const productCard = (p) => `<div class="card link"><div class="tags"><span class="tag">${esc(p.category)}</span></div><h3 style="margin-top:8px"><a href="/products/${p.id}/">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p><a class="more" href="/products/${p.id}/">Product details →</a></div>`;

const catalogue = {
  path: "/products/", title: "Products", trail: [["Products", "/products/"]],
  description: "Products from Lunanele Technology that South African organisations can use today, starting with the Luna Cybersecurity System and its free external security check.",
  jsonld: [{ "@context": "https://schema.org", "@type": "ItemList", name: "Lunanele technology products", itemListElement: sorted.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE.origin}/products/${p.id}/` })) }],
  body: () => `${hero({ eyebrow: "Lunanele Technology", title: "Products.", lead: "Software that South African organisations can use today." })}
${band(`<div class="grid">${sorted.map(productCard).join("")}</div>`, { eyebrow: "Available now", title: "Our products", id: "live" })}
${contactBlock({ source: "products", topics: ["Product demonstration or quote", "Partnership or reseller", "Support", "Something else"], title: "Ask about a product", subject: "Product enquiry" })}`,
};

const productPage = (p) => ({
  path: `/products/${p.id}/`, title: `${p.name} | Lunanele Technology`, fullTitle: `${p.name} | Lunanele Technology`,
  trail: [["Products", "/products/"], [p.name, `/products/${p.id}/`]],
  description: `${p.name}: ${p.summary} A product of Lunanele Technology.`.slice(0, 300),
  jsonld: [{ "@context": "https://schema.org", "@type": "SoftwareApplication", name: p.name, applicationCategory: "BusinessApplication", description: p.summary, url: `${SITE.origin}/products/${p.id}/`, publisher: { "@id": SITE.origin + "/#organization" } }],
  body: () => `${hero({ eyebrow: `${p.category} · Lunanele Technology`, title: esc(p.name), lead: esc(p.summary),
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
