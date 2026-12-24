import { SITE, SUBSIDIARIES, PRODUCTS } from "./data.mjs";
import { wordmark, esc } from "./layout.mjs";
import { hero, band, cards, list, note, contactBlock, table, statusTag } from "./parts.mjs";

const S = Object.fromEntries(SUBSIDIARIES.map((s) => [s.id, s]));
const orgLd = (s) => ({ "@context": "https://schema.org", "@type": "Organization", name: s.name, url: SITE.origin + s.path, description: s.summary, parentOrganization: { "@id": SITE.origin + "/#organization" }, address: { "@type": "PostalAddress", addressLocality: "Rustenburg", addressRegion: "North West", addressCountry: "ZA" } });
const subHero = (s, title, lead, ctas) => hero({ eyebrow: `${s.name} · A Lunanele Holdings company`, title, lead, ctas, scene: s.scene, sceneAlt: s.sceneAlt,
  facts: [["Owned by Lunanele Holdings", "Holding company"], [esc(s.sector), "Sector"], ["Rustenburg", "North West, South Africa"]] });
const idBand = (s, extra = "") => band(`<div class="card">${wordmark(s)}<p>${esc(s.summary)}</p>${extra}</div>`, { eyebrow: "Identity", title: esc(s.name) });
// Only activities under way today are shown. Planned activities stay off the public website.
const statusTable = (rows) => table(["What we do", "What it covers"], rows.filter(([, , st]) => st === "active").map(([a, b]) => [a, b]));

export default [
  {
    path: "/subsidiaries/", title: "Subsidiaries", trail: [["Subsidiaries", "/subsidiaries/"]],
    description: "The five subsidiaries of Lunanele Holdings: Agribusiness, Infrastructure, Innovation Technology, Capital and FX Trading.",
    body: () => `${hero({ eyebrow: "Subsidiaries", title: "Five companies, each with a clear mandate.", lead: "Every subsidiary is owned by Lunanele Holdings." })}
${band(cards(SUBSIDIARIES.map((s) => ({ top: wordmark(s), text: esc(s.summary), href: s.path, more: `Visit ${s.short}` }))), { eyebrow: "The companies", title: "Our subsidiaries" })}`,
  },
  {
    path: "/agriculture/", brand: S["agribusiness"], title: "Lunanele Agribusiness | From the Soil to the Shelf", fullTitle: "Lunanele Agribusiness | From the Soil to the Shelf",
    trail: [["Subsidiaries", "/subsidiaries/"], ["Lunanele Agribusiness", "/agriculture/"]],
    description: "Lunanele Agribusiness: crop and livestock production, procurement, storage, cold chain, agro-processing and wholesale distribution in the North West. A Lunanele Holdings company.",
    jsonld: [orgLd(S.agribusiness)],
    body: () => `${subHero(S.agribusiness, "From the soil to the shelf.", "Animal and plant production across the whole agricultural value chain: crops, livestock, storage, cold chain, agro-processing and distribution, from the North West to South African tables.", [["Work with us →", "#partners"], ["Start a conversation", "#contact", true]])}
${idBand(S.agribusiness)}
${band(statusTable([
  ["Agricultural procurement and wholesale", "Building relationships with farmers and with wholesale and commercial buyers of produce and eggs", "active"],
]), { alt: true, eyebrow: "The value chain", title: "What we do today" })}
${band(cards([
  { title: "Prospective farmers", text: "Smallholder and emerging farmers, and community trusts with land to develop, who want a reliable buyer, inputs and support. Tell us what you farm, where and in what volumes." },
  { title: "Suppliers", text: "Input suppliers, equipment dealers, transporters and service providers. Register your interest through the procurement portal.", href: "/procurement/", more: "Supplier registration" },
  { title: "Institutional buyers", text: "Retailers, wholesalers, processors, schools, hospitals and caterers buying produce, eggs or livestock. Tell us products, volumes, quality specifications and delivery points." },
  { title: "Commercial partners", text: "Landowners offering land to lease, processors and logistics firms interested in joint projects along the value chain." },
]), { id: "partners", eyebrow: "Partners", title: "Grow with us." })}
${contactBlock({ source: "agriculture", topics: ["Buying produce, eggs or livestock", "Farmer or community partnership", "Land or lease offer", "Supplier", "Careers", "Something else"], title: "Tell us what you have in mind.", subject: "Agribusiness enquiry" })}`,
  },
  {
    path: "/infrastructure/", brand: S["infrastructure"], title: "Lunanele Infrastructure | Civil, Energy and Industrial", fullTitle: "Lunanele Infrastructure | Civil, Energy and Industrial",
    trail: [["Subsidiaries", "/subsidiaries/"], ["Lunanele Infrastructure", "/infrastructure/"]],
    description: "Lunanele Infrastructure: civil engineering, construction, renewable energy, water infrastructure, warehousing and cold storage, with project feasibility and development. A Lunanele Holdings company.",
    jsonld: [orgLd(S.infrastructure)],
    body: () => `${subHero(S.infrastructure, "Built for the next fifty years.", "We plan, build and maintain civil works, energy systems, water infrastructure and industrial facilities across the North West and the rest of South Africa.", [["Discuss a project →", "#enquiries"], ["How we work", "#process", true]])}
${idBand(S.infrastructure)}
${band(statusTable([
  ["Project feasibility and development", "Site assessment, scoping, costing and approvals for new projects", "active"],
]), { alt: true, eyebrow: "Services", title: "What we do today", lead: "Every project is designed to be maintained for decades, not just handed over." })}
${band(`<div class="steps"><div><h3>Site visit and scope</h3><p>We walk the site with you and agree what is needed.</p></div><div><h3>Design and costing</h3><p>Drawings, a bill of quantities and a fixed quote.</p></div><div><h3>Approvals</h3><p>Municipal, environmental and grid paperwork handled.</p></div><div><h3>Build</h3><p>Weekly progress reports with photos and spend to date.</p></div><div><h3>Hand over and maintain</h3><p>As-built drawings, training and a maintenance plan.</p></div></div>`, { id: "process", eyebrow: "How we work", title: "One project, five stages." })}
${band(cards([
  { title: "Contractors and subcontractors", text: "Register through the procurement portal with your trade, grading and regions.", href: "/procurement/", more: "Register interest" },
  { title: "Developers", text: "Joint development of commercial, industrial or logistics property." },
  { title: "Municipalities and government", text: "Feasibility and delivery of civil, water and energy infrastructure, through lawful procurement processes only." },
  { title: "Mines and industrial operators", text: "Workshops, warehousing, energy and maintenance for operating sites." },
  { title: "Institutional partners", text: "Funders, engineering firms and training institutions supporting infrastructure delivery and skills." },
]), { id: "enquiries", alt: true, eyebrow: "Who we serve", title: "Enquiry channels" })}
${contactBlock({ source: "infrastructure", topics: ["A project to price", "Solar, energy or water", "Partnership or joint venture", "Municipality or government", "Mine or industrial operator", "Supplier or subcontractor", "Careers", "Something else"], title: "Tell us about your project.", subject: "Infrastructure enquiry" })}`,
  },
  {
    path: "/technology/", brand: S["technology"], title: "Lunanele Innovation Technology", trail: [["Subsidiaries", "/subsidiaries/"], ["Lunanele Innovation Technology", "/technology/"]],
    description: "Lunanele Innovation Technology builds software and cybersecurity products for South African organisations, including the Luna Cybersecurity System. A Lunanele Holdings company.",
    jsonld: [orgLd(S.technology)],
    body: () => `${subHero(S.technology, "Guarding what organisations build.", "Software and cybersecurity for South African organisations.", [["Our products →", "/products/"], ["Free security check", "/security", true]])}
${idBand(S.technology)}
${band(`<div class="grid">${PRODUCTS.map((p) => `<div class="card link"><h3><a href="/products/${p.id}/">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p><a class="more" href="/products/${p.id}/">Product details →</a></div>`).join("")}</div>`, { alt: true, eyebrow: "Available now", title: "Our products" })}
${band(note("<strong>Security testing only with permission.</strong> Lunanele never tests an organisation's systems without the owner's written authorisation and an agreed scope. Unauthorised access is an offence under the Cybercrimes Act."), { eyebrow: "Responsible technology", title: "A line we do not cross" })}
${contactBlock({ source: "technology", topics: ["Product demonstration or quote", "Security check follow-up", "Partnership or reseller", "Support", "Careers", "Something else"], title: "Talk to Lunanele Technology", subject: "Technology enquiry" })}`,
  },
  {
    path: "/capital/", brand: S["capital"], title: "Lunanele Capital | Group Treasury and Capital Management", fullTitle: "Lunanele Capital | Group Treasury and Capital Management",
    trail: [["Subsidiaries", "/subsidiaries/"], ["Lunanele Capital", "/capital/"]],
    description: "Lunanele Capital manages the Lunanele group's own treasury, liquidity and capital allocation. It does not take deposits, sell investment products or give financial advice.",
    jsonld: [orgLd(S.capital)],
    body: () => `${subHero(S.capital, "Careful stewardship of the group's own capital.", "Lunanele Capital looks after the Lunanele group's own money. It does not offer financial services to the public.", [["What we are not →", "#not"], ["Institutional contact", "#contact", true]])}
${band(note("<strong>Lunanele Capital does not offer financial services to the public.</strong> It invests only the Lunanele group's own money. It does not take deposits, manage money for anyone else, sell investment products, promise returns or give financial advice. If you are looking to invest your savings, please speak to a financial services provider authorised by the <a href=\"https://www.fsca.co.za/\">FSCA</a>.", "stop"), { id: "not", eyebrow: "Read this first", title: "What we are, and what we are not" })}
${idBand(S.capital)}
${contactBlock({ source: "capital", topics: ["Bank or institutional matter", "Something else"], title: "Institutional contact", lead: "This channel is for banks, auditors, institutions and group partners. It is not for investment offers or requests to invest.", subject: "Lunanele Capital" })}`,
  },
  {
    path: "/fx-trading/", brand: S["fx-trading"], title: "Lunanele FX Trading", trail: [["Subsidiaries", "/subsidiaries/"], ["Lunanele FX Trading", "/fx-trading/"]], noindex: true,
    description: "Lunanele FX Trading is an internal financial-markets research unit of Lunanele Holdings. It offers no services to the public and accepts no client money.",
    body: () => `${hero({ eyebrow: "Lunanele FX Trading · A Lunanele Holdings company", title: "Internal research. No public services.", lead: "Lunanele FX Trading does not offer any services to the public.", scene: S["fx-trading"].scene, sceneAlt: S["fx-trading"].sceneAlt })}
${band(note(`<strong>Lunanele FX Trading does not deal with the public.</strong>
<ul style="margin:10px 0 0 20px">
<li>It does not open trading accounts or accept deposits or client money.</li>
<li>It does not offer signals, courses, managed accounts, copy trading or investment opportunities.</li>
<li>It does not promise or advertise returns.</li>
<li>It is not an authorised financial services provider. Public activities will remain closed unless and until every applicable regulatory requirement is met.</li>
</ul>
<p style="margin-top:10px">Anyone using the Lunanele name to offer forex trading, investments or returns is not acting for us. Please <a href="/fraud-awareness/">report it</a>.</p>`, "stop"), { eyebrow: "Restrictions", title: "What this company does not do" })}
${idBand(S["fx-trading"])}
`,
  },
];
