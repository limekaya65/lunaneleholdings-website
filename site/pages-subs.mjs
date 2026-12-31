import { SITE, SUBSIDIARIES } from "./data.mjs";
import { wordmark, esc } from "./layout.mjs";
import { hero, band, cards, list, note, contactBlock, table, statusTag } from "./parts.mjs";

const S = Object.fromEntries(SUBSIDIARIES.map((s) => [s.id, s]));
const orgLd = (s) => ({ "@context": "https://schema.org", "@type": "Organization", name: s.name, url: SITE.origin + s.path, description: s.summary, parentOrganization: { "@id": SITE.origin + "/#organization" }, address: { "@type": "PostalAddress", addressLocality: "Rustenburg", addressRegion: "North West", addressCountry: "ZA" } });
const subHero = (s, title, lead, ctas) => hero({ eyebrow: `${s.name} · A Lunanele Holdings company`, title, lead, ctas, glass: s.glass,
  facts: [["Owned by Lunanele Holdings", "Holding company"], [esc(s.sector), "Sector"], ["Rustenburg", "North West, South Africa"]] });
const idBand = (s, extra = "") => band(`<div class="card">${wordmark(s)}<p>${esc(s.summary)}</p>${extra}</div>`, { eyebrow: "Identity", title: esc(s.name) });
// Only activities under way today are shown. Planned activities stay off the public website.
const statusTable = (rows) => table(["What we do", "What it covers"], rows.filter(([, , st]) => st === "active").map(([a, b]) => [a, b]));

export default [
  {
    path: "/subsidiaries/", title: "Subsidiaries", trail: [["Subsidiaries", "/subsidiaries/"]],
    description: "The five subsidiaries of Lunanele Holdings: Agribusiness, Infrastructure, Technology, Capital and FX Trading.",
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
    body: () => `${subHero(S.infrastructure, "Built for the next fifty years.", "We are starting with project feasibility and development: site assessment, scoping, costing and approvals for civil, energy, water and industrial projects in the North West.", [["Discuss a project →", "#enquiries"], ["How we work", "#process", true]])}
${idBand(S.infrastructure)}
${band(statusTable([
  ["Project feasibility and development", "Site assessment, scoping, costing and approvals for new projects", "active"],
]), { alt: true, eyebrow: "Services", title: "What we do today", lead: "Every project is designed to be maintained for decades, not just handed over." })}
${band(`<div class="steps"><div><h3>Site visit and scope</h3><p>We walk the site with you and agree what is needed.</p></div><div><h3>Design and costing</h3><p>Drawings, a bill of quantities and a fixed quote.</p></div><div><h3>Approvals</h3><p>Municipal, environmental and grid paperwork handled.</p></div><div><h3>Build</h3><p>Weekly progress reports with photos and spend to date, once a project is under way.</p></div><div><h3>Hand over and maintain</h3><p>As-built drawings, training and a maintenance plan.</p></div></div>`, { id: "process", eyebrow: "How we will work", title: "How a project will run, in five stages." })}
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
    path: "/technology/", brand: S["technology"], title: "Lunanele Technology | Software and Cybersecurity", fullTitle: "Lunanele Technology | Software and Cybersecurity",
    trail: [["Subsidiaries", "/subsidiaries/"], ["Lunanele Technology", "/technology/"]],
    description: "Lunanele Technology is the Lunanele group's software and cybersecurity company. Its products, prices and customer sign-in are on its own site, tech.lunaneleholdings.com. A Lunanele Holdings company.",
    jsonld: [{ ...orgLd(S.technology), sameAs: [SITE.tech + "/"] }],
    body: () => `${subHero(S.technology, "Software and cybersecurity for South African organisations.", "Lunanele Technology builds the group's software and security products. Its first product is Luna Cybersecurity.", [["Visit Lunanele Technology's site →", SITE.tech + "/"], ["Contact the company", "#contact", true]])}
${idBand(S.technology, `<p style="margin-top:12px">Products, prices, the free security check and customer sign-in are on Lunanele Technology's own site: <a class="prose-link" href="${SITE.tech}/">tech.lunaneleholdings.com</a>.</p>`)}
${band(note("<strong>Security testing only with permission.</strong> Lunanele never tests an organisation's systems without the owner's written authorisation and an agreed scope. Unauthorised access is an offence under the Cybercrimes Act."), { alt: true, eyebrow: "Responsible technology", title: "A line we do not cross" })}
${contactBlock({ source: "technology", topics: ["Partnership or reseller", "Supplier", "Careers", "Something else"], title: "Contact Lunanele Technology", lead: "For partnerships, suppliers and careers. Product questions, quotes and customer support are handled on tech.lunaneleholdings.com.", subject: "Technology enquiry" })}
${band(`<p class="small muted">Lunanele Technology is a subsidiary of ${esc(SITE.legalName)} (CIPC ${esc(SITE.cipc)}). Lunanele Technology is registered with the CIPC as company ${esc(S.technology.cipc)}; registration of the Lunanele Technology name is pending. ${esc(SITE.address)}.</p>`)}`,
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
    description: "Lunanele FX Trading is a subsidiary of Lunanele Holdings that works in financial markets for the group only. It offers no services to the public and accepts no client money.",
    body: () => `${hero({ eyebrow: "Lunanele FX Trading · A Lunanele Holdings company", title: "For the group only. No public services.", lead: "Lunanele FX Trading does not offer any services to the public.", glass: S["fx-trading"].glass })}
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
