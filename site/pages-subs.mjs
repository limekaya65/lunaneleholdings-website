import { SITE, SUBSIDIARIES, LUNA_PLANS, LUNA_ONCE_OFF } from "./data.mjs";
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
    path: "/technology/", brand: S["technology"], title: "Lunanele Technology | Luna Cybersecurity", fullTitle: "Lunanele Technology | Luna Cybersecurity",
    trail: [["Subsidiaries", "/subsidiaries/"], ["Lunanele Technology", "/technology/"]],
    description: "Lunanele Technology makes Luna Cybersecurity: a daily outside check of your email and website protections, with plain-language fixes. Free for one domain, paid plans from R499 a month.",
    jsonld: [orgLd(S.technology), { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Luna Cybersecurity System", applicationCategory: "SecurityApplication", operatingSystem: "Web", url: SITE.origin + "/technology/",
      publisher: { "@type": "Organization", name: S.technology.name },
      offers: LUNA_PLANS.filter((p) => /^R[\d,]+$/.test(p.price)).map((p) => ({ "@type": "Offer", name: p.name, price: p.price.replace(/[R,]/g, ""), priceCurrency: "ZAR" })) }],
    body: () => `${hero({ eyebrow: "Lunanele Technology · A Lunanele Holdings company", title: "See your organisation the way attackers do.",
  lead: "Luna Cybersecurity checks your email and website protections from the outside every day, and tells you in plain language what to fix first. Start free with one domain.",
  ctas: [["Run the free check →", "/security"], ["Start free", "/app/signup", true]], scene: S.technology.scene, sceneAlt: S.technology.sceneAlt,
  facts: [["Free plan", "One domain, checked daily"], ["From R499 a month", "Paid plans for more domains"], ["Rustenburg", "North West, South Africa"]] })}
${band(`<div class="steps"><div><h3>Enter your domain</h3><p>Type the web address your organisation uses for email and its website. To show it is yours, add one DNS record at your domain host; the check page shows you which.</p></div><div><h3>Read your report</h3><p>Each finding is written in plain language, ranked by how much it matters, with the fix spelled out.</p></div><div><h3>Fix what matters first</h3><p>Do it yourself or with your IT provider, or book Lunanele fix-it support. Luna keeps checking every day and tells you when something gets worse.</p></div></div>`, { id: "how", eyebrow: "How it works", title: "Three steps, no installation." })}
${band(cards([
  { title: "Email that can be forged in your name", text: "Without the right email settings, anyone can send a message that looks like it came from you, such as a fake invoice with new bank details. Luna checks whether your domain is protected." },
  { title: "Website missing basic protections", text: "Missing security settings and expiring certificates leave a website easier to attack and harder for visitors to trust. Luna lists what is missing and how to add it." },
  { title: "Forgotten parts of your organisation online", text: "Old subdomains and services that nobody looks after are a common way in. Paid plans find them and watch them for you." },
  { title: "Your name used against you", text: "Professional and Business plans look for lookalike and phishing domains, subdomain takeover, malware reputation and breach history." },
]), { alt: true, eyebrow: "What Luna looks for", title: "The things attackers check first." })}
${band(`<div class="grid">${LUNA_PLANS.map((p) => `<div class="card"><h3>${esc(p.name)}</h3><p class="price"><b>${esc(p.price)}</b>${p.per ? ` <span>${esc(p.per)}</span>` : ""}</p><p class="small"><strong>${esc(p.domains)}</strong></p><p>${esc(p.text)}</p><a class="more" href="${p.cta[1]}">${esc(p.cta[0])} →</a></div>`).join("")}</div>
${table(["Once-off service", "Price", "What you get"], LUNA_ONCE_OFF.map(([a, b, c]) => [esc(a), esc(b), esc(c)]))}
<p class="small muted" style="margin-top:14px"><strong>Preview: prices are not final yet.</strong> Prices are in South African rand, excluding VAT. Monthly plans are billed each month and can be changed from your dashboard. See the <a class="inline" href="/terms">Luna terms</a> and <a class="inline" href="/privacy">Luna privacy notice</a>.</p>`, { id: "pricing", eyebrow: "Plans and prices", title: "Start free. Pay when you need more." })}
${band(cards([
  { title: "Professional practices", text: "Accountants, lawyers and consultants hold client information that POPIA requires them to protect, and their email is a target for invoice fraud." },
  { title: "Schools", text: "Schools hold learner and parent records and send official messages that parents trust. A forged school email is believed." },
  { title: "Clinics", text: "Patient records are among the most sensitive personal information there is. Luna shows the outside gaps before someone else finds them." },
  { title: "Small and medium businesses", text: "No security team needed. Luna does the daily watching and tells you, in plain language, what to ask your IT provider to fix." },
]), { eyebrow: "Who it's for", title: "Built for organisations without a security team." })}
${band(`<div class="grid two" style="align-items:start">
  <div class="prose"><h3 style="margin-top:0">Does the free check touch my systems?</h3><p>No. It reads only public DNS and website information for the domain you enter, the same information anyone on the internet can see. It runs only on a domain whose owner has agreed, by adding one DNS record.</p>
  <h3>Who looks at the results?</h3><p>Luna's checks are automated. Every deep scan and code scan is also checked by a Lunanele analyst before you receive the report.</p></div>
  <div class="prose"><h3 style="margin-top:0">What do I need to start?</h3><p>Your domain and one DNS record that shows it is yours. For a plan you also need an email address, and you confirm the domain from your dashboard.</p>
  <h3>Can I change or stop my plan?</h3><p>Yes, from your dashboard. The free plan stays free for one domain.</p></div>
</div>`, { alt: true, eyebrow: "Questions", title: "Before you start" })}
${band(note("<strong>Security testing only with permission.</strong> Lunanele never tests an organisation's systems without the owner's written authorisation and an agreed scope. Unauthorised access is an offence under the Cybercrimes Act."), { eyebrow: "Responsible technology", title: "A line we do not cross" })}
${band(`<div class="grid two"><div class="card"><h3>Already a customer?</h3><p>Sign in to see your domains, findings and reports.</p><a class="more" href="/app/login">Sign in →</a></div><div class="card"><h3>Prefer to talk first?</h3><p>Send a WhatsApp message and we will set up a short walkthrough of Luna for your organisation.</p><a class="more" href="${SITE.whatsapp}?text=${encodeURIComponent("Hello, I'd like a short walkthrough of Luna Cybersecurity.")}" target="_blank" rel="noopener">Book a walkthrough on WhatsApp →</a></div></div>`, { eyebrow: "Get in touch", title: "Sign in or talk to us" })}
${contactBlock({ source: "technology", topics: ["Product demonstration or quote", "Enterprise quote", "Security check follow-up", "Partnership or reseller", "Support", "Careers", "Something else"], title: "Talk to the Lunanele Technology team", lead: "Ask for a walkthrough, an Enterprise quote or help with a finding. Every message is read by a person.", subject: "Technology enquiry" })}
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
    body: () => `${hero({ eyebrow: "Lunanele FX Trading · A Lunanele Holdings company", title: "For the group only. No public services.", lead: "Lunanele FX Trading does not offer any services to the public.", scene: S["fx-trading"].scene, sceneAlt: S["fx-trading"].sceneAlt })}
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
