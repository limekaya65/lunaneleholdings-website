import { SITE, SUBSIDIARIES, PRODUCTS, ANNOUNCEMENTS, PRIMARY_EMAIL } from "./data.mjs";
import { wordmark, esc, icon } from "./layout.mjs";
import { hero, band, cards, list, note, contactBlock, emailLine, statusTag, fmtDate } from "./parts.mjs";

const GENERAL_TOPICS = ["Business or government partnership", "Our products and services", "Supplier or vendor", "Careers", "Media", "Something else"];

const orgLd = {
  "@context": "https://schema.org", "@type": "Organization", "@id": SITE.origin + "/#organization",
  name: "Lunanele Holdings", legalName: SITE.legalName, url: SITE.origin + "/",
  logo: { "@type": "ImageObject", url: SITE.origin + "/logo.jpg", width: 256, height: 256 }, image: SITE.origin + "/logo.jpg",
  description: "Diversified South African holding company with five subsidiaries in agribusiness, infrastructure, technology, capital and financial-markets research.",
  foundingDate: SITE.founded, identifier: { "@type": "PropertyValue", propertyID: "CIPC registration number", value: SITE.cipc },
  email: PRIMARY_EMAIL, telephone: SITE.phoneE164,
  address: { "@type": "PostalAddress", streetAddress: SITE.addressParts.street, addressLocality: SITE.addressParts.city, addressRegion: SITE.addressParts.region, postalCode: SITE.addressParts.postcode, addressCountry: "ZA" },
  areaServed: { "@type": "Country", name: "South Africa" },
  founder: { "@type": "Person", name: SITE.founder.name },
  contactPoint: [{ "@type": "ContactPoint", contactType: "corporate relations", email: PRIMARY_EMAIL, telephone: SITE.phoneE164, areaServed: "ZA", availableLanguage: ["English"] }],
  subOrganization: SUBSIDIARIES.filter((s) => s.publicFacing).map((s) => ({ "@type": "Organization", name: s.name, url: SITE.origin + s.path, description: s.summary })),
};
const siteLd = { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE.origin + "/#website", name: "Lunanele Holdings", alternateName: SITE.legalName, url: SITE.origin + "/", publisher: { "@id": SITE.origin + "/#organization" }, inLanguage: "en-ZA" };

const subsidiaryCards = () => cards(SUBSIDIARIES.map((s) => ({ top: wordmark(s), text: esc(s.summary), tags: `<div class="tags"><span class="tag${s.publicFacing ? "" : " restricted"}">${esc(s.stage)}</span></div>`, href: s.path, more: `Visit ${s.short}` })));

export default [
  {
    path: "/", fullTitle: "Lunanele Holdings | Diversified South African Holding Company",
    title: "Lunanele Holdings",
    description: "Lunanele Holdings (Pty) Ltd is a diversified South African holding company. It owns and governs five subsidiaries in agribusiness, infrastructure, technology, capital and financial-markets research.",
    jsonld: [orgLd, siteLd],
    body: () => `${hero({ home: true, eyebrow: "Diversified South African holding company", title: 'Building <span style="white-space:nowrap">long-term</span> value across five companies.',
      lead: "Lunanele Holdings owns and governs South African companies in agribusiness, infrastructure, technology and capital, with an internal financial-markets research unit. The holding company sets direction, governance and capital discipline; each subsidiary runs its own sector.",
      ctas: [["Explore the group →", "/subsidiaries/"], ["Contact the group", "/contact/", true]],
      facts: [[`CIPC Reg. ${SITE.cipc}`, "Incorporated 2025"], ["5 subsidiaries", "Owned by the holding company"], ["Rustenburg", "North West, South Africa"]] })}
${band(subsidiaryCards() + note(`Subsidiary registrations are being confirmed with CIPC. Until a registration number is confirmed, each subsidiary page says so rather than showing a number. Lunanele FX Trading is an internal research unit: it does not offer services to the public.`), { id: "group", eyebrow: "The group", title: "Five companies. One long-term plan.", lead: "Each company has a clear mandate, its own customers and partners, and shared group services for governance, technology and finance." })}
${band(`<div class="grid">${[
  ["About the group", "Who we are, how the group is organised and the principles we hold ourselves to.", "/about/"],
  ["Governance and compliance", "Board oversight, policies, regulatory frameworks and the document registry.", "/governance/"],
  ["Technology products", "The product catalogue of Lunanele Innovation Technology, each with an honest development status.", "/products/"],
  ["Procurement and suppliers", "How to register interest as a supplier or contractor, and how we buy.", "/procurement/"],
  ["Careers and traineeships", "How we recruit, our candidate privacy notice and future opportunities.", "/careers/"],
  ["Report a concern", "Fraud, impersonation, security issues, privacy complaints and whistleblowing.", "/report/"],
].map(([t, p, h]) => `<div class="card link"><h3><a href="${h}">${t}</a></h3><p>${p}</p><a class="more" href="${h}">Open →</a></div>`).join("")}</div>`, { alt: true, eyebrow: "Institutional information", title: "Everything in one place." })}
${band(`<div class="grid">${ANNOUNCEMENTS.map((a) => `<div class="card"><p class="eyebrow" style="margin-bottom:6px">${esc(a.type)} · ${fmtDate(a.date)}</p><h3><a href="${a.href}">${esc(a.title)}</a></h3><p>${esc(a.body)}</p></div>`).join("")}</div><p style="margin-top:22px"><a class="prose-link" href="/announcements/">All announcements →</a></p>`, { eyebrow: "Latest", title: "Announcements" })}
${band(`<div class="steps">
  <div><h3>Send an enquiry</h3><p>Use the form below, WhatsApp or email. It takes about two minutes.</p></div>
  <div><h3>We reply within five business days</h3><p>A member of the executive office responds and routes your enquiry to the right company.</p></div>
  <div><h3>Meet and agree terms</h3><p>If there is a fit, we sign a mutual NDA, share documents and meet directly.</p></div>
</div>`, { id: "how", eyebrow: "How to engage", title: "From first message to partnership.", lead: "No NDA or commitment is needed to start. Tell us who you are and what you have in mind." })}
${contactBlock({ source: "home", topics: GENERAL_TOPICS, heading: "Send an enquiry", title: "Tell us what you would like to build together.", lead: "Partners, government, suppliers, customers and job seekers are welcome. Every enquiry is read by a person and handled in confidence." })}`,
  },
  {
    path: "/about/", title: "About Lunanele Holdings", trail: [["About", "/about/"]],
    description: "About Lunanele Holdings (Pty) Ltd: a diversified South African holding company based in Rustenburg, North West, with five subsidiaries.",
    body: () => `${hero({ eyebrow: "About the group", title: "A South African holding company built for the long term.", lead: "Lunanele Holdings was incorporated in 2025 in Rustenburg, North West. It owns and governs a group of companies chosen so that each strengthens the others: food, the infrastructure that moves and stores it, the technology that runs it and the capital discipline that funds it." })}
${band(`<div class="prose">
  <h3>What the holding company does</h3>
  <p>The holding company does not trade with customers. It sets group strategy and policy, appoints and oversees subsidiary leadership, allocates capital, and provides shared services: governance and company secretarial support, finance, technology and communications.</p>
  <h3>What the subsidiaries do</h3>
  <p>Each subsidiary runs its own sector with its own customers, suppliers and partners. Read about each one on the <a href="/subsidiaries/">subsidiaries page</a>.</p>
  <h3>Where we are today</h3>
  <p>Lunanele is a young group. Lunanele Innovation Technology is in early commercial release, with a live free security check and products available on request. Agribusiness and Infrastructure are establishing operations and partnerships. Capital manages the group's own treasury only. FX Trading is internal research. We describe each activity as it actually stands, and we mark planned work as planned.</p>
</div>`, { eyebrow: "Overview", title: "How the group works" })}
${band(cards([
  { title: "Integrity", text: "We say what is true about our companies and products, including what is not ready yet." },
  { title: "Stewardship", text: "We use the group's own capital carefully. Group policy rules out external borrowing by the holding company and its subsidiaries." },
  { title: "Accountability", text: "Decisions are recorded, approvals are documented and every change to group records is written to an audit log." },
  { title: "Privacy by design", text: "We collect only what we need, protect it, and explain how we use it, as POPIA requires." },
  { title: "Local value", text: "We build in and for the North West and South Africa: local suppliers, local jobs and skills development." },
  { title: "Long-term view", text: "We prefer assets and partnerships we intend to keep for decades over quick returns." },
]), { alt: true, eyebrow: "Principles", title: "What we hold ourselves to" })}
${band(`<div class="grid two">${[["Registered name", SITE.legalName], ["Registration number", `CIPC ${SITE.cipc}`], ["Registered address", SITE.address], ["Founder and director", SITE.founder.name], ["Primary contact", `<a class="prose-link" href="mailto:${PRIMARY_EMAIL}">${PRIMARY_EMAIL}</a>`], ["Website", SITE.origin]].map(([k, v]) => `<div class="card"><p class="eyebrow" style="margin:0">${k}</p><p style="color:var(--text);font-size:1.02rem;margin-top:6px">${v}</p></div>`).join("")}</div>`, { eyebrow: "Company information", title: "Registered details", lead: "These details are published as required by section 43 of the Electronic Communications and Transactions Act." })}`,
  },
  {
    path: "/leadership/", title: "Founder and Leadership", trail: [["About", "/about/"], ["Founder and leadership", "/leadership/"]],
    description: "The founder and leadership of Lunanele Holdings (Pty) Ltd and how the executive office can be contacted.",
    body: () => `${hero({ eyebrow: "Founder and leadership", title: "Accountable leadership, clearly identified.", lead: "Knowing who leads a company, and how to reach them through official channels, protects partners from impersonation and makes accountability clear." })}
${band(`<div class="grid two">
  <div class="card"><div class="wordmark"><span class="mark">${icon("holdings")}</span><span class="name">${esc(SITE.founder.name)}<small>Founder and Director</small></span></div>
    <p>Founded Lunanele Holdings in 2025 and serves as its director. Sets the group's strategy, chairs its governance processes and is accountable for the group's conduct.</p>
    <p class="small" style="margin-top:12px">Lunanele will never ask you to pay money into a personal bank account or to deal with someone claiming to act for the founder outside the official channels on this website. <a class="prose-link" href="/fraud-awareness/">Fraud awareness</a></p></div>
  <div class="card"><h3>Subsidiary leadership</h3><p>Subsidiary boards and senior appointments are being formalised as each subsidiary's registration is confirmed. Appointments will be published here once they are made and recorded. Until then, the founder oversees each subsidiary directly through the holding company.</p></div>
</div>`, { eyebrow: "Leadership", title: "The founder" })}
${band(`<div class="prose"><p>The executive office handles correspondence for the founder, board matters and requests from government, institutions and partners.</p><p style="margin-top:14px"><strong>Executive office:</strong> ${emailLine("chairperson", "Executive office")}</p><p class="small muted" style="margin-top:10px">Requests for meetings, speaking engagements or interviews: please say who you represent, the purpose and the dates you have in mind.</p></div>`, { alt: true, eyebrow: "Executive office", title: "Contacting the executive office" })}`,
  },
  {
    path: "/group-structure/", title: "Group Structure", trail: [["About", "/about/"], ["Group structure", "/group-structure/"]],
    description: "The group structure of Lunanele Holdings (Pty) Ltd and its five subsidiaries, with each company's mandate and current stage.",
    body: () => `${hero({ eyebrow: "Group structure", title: "One holding company. Five subsidiaries.", lead: "The holding company owns each subsidiary and governs it through group policy, delegated authority and regular reporting. Ownership details of the holding company itself are kept in its statutory registers and filed with CIPC; they are not published here." })}
${band(`<div class="org" role="img" aria-label="Organisation chart: Lunanele Holdings at the top, with five subsidiaries below">
  <div class="node"><b>Lunanele Holdings (Pty) Ltd</b><span>CIPC Reg. ${SITE.cipc} · Holding company</span></div>
  <div class="stem"></div>
  <div class="row">${SUBSIDIARIES.map((s) => `<a class="node" href="${s.path}"><b>${esc(s.name.replace("Lunanele ", ""))}</b><span>${esc(s.stage)}</span></a>`).join("")}</div>
</div>
<p class="small muted" style="margin-top:18px;text-align:center">Select a company to read its mandate.</p>`, { eyebrow: "Organisation chart", title: "How the group fits together" })}
${band(`<div class="tablewrap"><table><thead><tr><th scope="col">Company</th><th scope="col">Mandate</th><th scope="col">Stage</th><th scope="col">Registration</th></tr></thead><tbody>${SUBSIDIARIES.map((s) => `<tr><td><a class="prose-link" href="${s.path}">${esc(s.name)}</a></td><td>${esc(s.summary)}</td><td>${esc(s.stage)}</td><td>Being confirmed with CIPC</td></tr>`).join("")}</tbody></table></div>
${note("<strong>Shared group services.</strong> The holding company provides governance and company secretarial support, finance and treasury oversight (through Lunanele Capital), technology (through Lunanele Innovation Technology) and communications. Intercompany services are documented in written agreements before they are billed.")}`, { alt: true, eyebrow: "Companies", title: "Mandates at a glance" })}`,
  },
  {
    path: "/strategy/", title: "Corporate Strategy", trail: [["About", "/about/"], ["Corporate strategy", "/strategy/"]],
    description: "The corporate strategy of Lunanele Holdings: an integrated value chain across food, infrastructure, technology and capital, funded by the group's own capital.",
    body: () => `${hero({ eyebrow: "Corporate strategy", title: "An integrated group, built in deliberate stages.", lead: "Our strategy is to own more of the value chains South Africa depends on, starting in the North West, and to grow each company only as fast as its governance, people and capital allow." })}
${band(cards([
  { title: "1. Integrate the value chain", text: "Agribusiness produces and distributes food; Infrastructure builds the storage, cold chain and energy it needs; Technology runs operations and records; Capital allocates the group's own funds between them." },
  { title: "2. Technology as the group's operating system", text: "Every company runs on shared platforms (LunaCore, Luna Cybersecurity, Tender Intelligence) so that controls, records and reporting are consistent." },
  { title: "3. Own capital, no external borrowing", text: "Group policy rules out external borrowing by the holding company and subsidiaries. Growth is funded from retained earnings and the group's own capital." },
  { title: "4. Governance before scale", text: "Registers, delegations of authority, privacy controls and audit trails are put in place before activities are expanded." },
  { title: "5. Local first", text: "Rustenburg and the North West first: local suppliers, local employment, and skills development through traineeships." },
  { title: "6. Regulatory discipline", text: "Activities that need a licence or approval (for example financial services or the use of the word “bank”) are not offered until the requirement is met." },
]), { eyebrow: "Strategic pillars", title: "Six pillars" })}
${band(`<div class="steps">
  <div><h3>Foundation</h3><p>Holding company, governance framework, group policies and shared technology platforms.</p></div>
  <div><h3>Early operations</h3><p>Technology in early commercial release. Agribusiness and Infrastructure partnerships and first projects.</p></div>
  <div><h3>Scale with controls</h3><p>Subsidiary registrations confirmed, boards appointed, and operations grown project by project.</p></div>
</div>${note("This is a statement of intent, not a forecast. The group publishes no financial projections.", "warn")}`, { alt: true, eyebrow: "Roadmap", title: "Where we are on the path" })}`,
  },
  {
    path: "/investors/", title: "Investor and Institutional Relations", trail: [["About", "/about/"], ["Investor and institutional relations", "/investors/"]],
    description: "Investor and institutional relations at Lunanele Holdings: a private company that does not offer shares or investments to the public, and how institutions can engage.",
    body: () => `${hero({ eyebrow: "Investor and institutional relations", title: "A private company, engaging institutions directly.", lead: "Lunanele Holdings is a private company. Its shares are not listed and are not offered to the public." })}
${band(`${note("<strong>Important.</strong> Lunanele Holdings and its subsidiaries do not offer shares, investment products, deposits or returns to members of the public. Anyone who offers you an investment “in Lunanele” is not acting for us. Please report it on the <a href=\"/fraud-awareness/\">fraud awareness page</a>.", "stop")}
<div class="prose"><h3>Who this page is for</h3>
<p>Banks, development finance institutions, government departments and agencies, municipalities, auditors, verification agencies and established companies considering a partnership or joint venture with the group or one of its subsidiaries.</p>
<h3>What we can share</h3>
<p>On request and under a mutual non-disclosure agreement where appropriate: company registration documents, a group overview, details of a specific project and the relevant subsidiary's credentials. Confidential records (the Memorandum of Incorporation, ownership registers and internal financial information) are shared only where there is a legitimate need and appropriate legal basis.</p>
<h3>Funding policy</h3>
<p>Group policy rules out external borrowing by the holding company and its subsidiaries. Project funding proposals are evaluated by Lunanele Capital on behalf of the group.</p></div>`, { eyebrow: "Our position", title: "What to know first" })}
${contactBlock({ source: "investors", topics: ["Institutional or government engagement", "Bank or development finance institution", "Joint venture or project partnership", "Verification or audit request", "Something else"], title: "Institutional enquiries", subject: "Institutional relations" })}`,
  },
  {
    path: "/partnerships/", title: "Strategic Partnerships", trail: [["About", "/about/"], ["Strategic partnerships", "/partnerships/"]],
    description: "Strategic partnerships with Lunanele Holdings and its subsidiaries: who we partner with and how to propose a partnership.",
    body: () => `${hero({ eyebrow: "Strategic partnerships", title: "Partners who share a long-term view.", lead: "We look for partners whose strengths complement one of our companies, and who want a relationship measured in years." })}
${band(cards([
  { title: "Agriculture partners", text: "Farmers, community trusts with land, landowners, processors, retailers, wholesalers and input suppliers.", href: "/agriculture/#partners", more: "Agribusiness partnerships" },
  { title: "Infrastructure partners", text: "Contractors, developers, engineering firms, municipalities, mines and industrial operators.", href: "/infrastructure/#enquiries", more: "Infrastructure partnerships" },
  { title: "Technology partners", text: "Resellers, integrators, managed-service providers and organisations wanting to pilot our products.", href: "/technology/", more: "Technology partnerships" },
  { title: "Institutional partners", text: "Government, development agencies, universities and training providers, including for traineeships.", href: "/investors/", more: "Institutional relations" },
]), { eyebrow: "Who we partner with", title: "Partnership areas" })}
${band(`<div class="steps"><div><h3>Introduce yourself</h3><p>Who you are, what you propose and which company it concerns.</p></div><div><h3>Initial review</h3><p>The relevant company reviews fit, capacity and any regulatory considerations.</p></div><div><h3>Due diligence and NDA</h3><p>Both sides verify each other and sign a mutual NDA before detailed documents are shared.</p></div><div><h3>Written agreement</h3><p>No partnership exists until it is approved under group delegations and signed.</p></div></div>
${note("A conversation, meeting or letter of intent does not create a partnership, exclusivity or a commitment to contract. Only a signed agreement does.")}`, { alt: true, eyebrow: "Process", title: "How a partnership is formed" })}
${contactBlock({ source: "partnerships", topics: ["Agriculture partnership", "Infrastructure partnership or joint venture", "Technology partnership or reseller", "Institutional or government partnership", "Something else"], title: "Propose a partnership", mailLocal: "partnerships", subject: "Partnership proposal" })}`,
  },
  {
    path: "/stakeholders/", title: "Stakeholder Relations", trail: [["About", "/about/"], ["Stakeholder relations", "/stakeholders/"]],
    description: "How Lunanele Holdings engages its stakeholders: communities, employees, suppliers, customers, government and regulators.",
    body: () => `${hero({ eyebrow: "Stakeholder relations", title: "Listening to the people our work affects.", lead: "Our stakeholders include the communities where we operate, our employees and trainees, suppliers, customers, government, regulators and partners." })}
${band(`<div class="tablewrap"><table><thead><tr><th>Stakeholder</th><th>What matters to them</th><th>How we engage</th></tr></thead><tbody>
<tr><td>Communities</td><td>Local jobs, land use, safety, environmental impact</td><td>Engagement before projects start; a named contact per project</td></tr>
<tr><td>Employees and trainees</td><td>Fair treatment, safety, development</td><td>Written terms, training plans, confidential reporting</td></tr>
<tr><td>Suppliers and contractors</td><td>Fair selection, prompt payment, clear requirements</td><td>Procurement portal and published process</td></tr>
<tr><td>Customers</td><td>Reliable service, honest product information, privacy</td><td>Customer support, service status, privacy centre</td></tr>
<tr><td>Government and regulators</td><td>Compliance, cooperation, accurate information</td><td>Executive office; timely statutory filings</td></tr>
<tr><td>Partners</td><td>Shared goals, transparency</td><td>Written agreements and regular reporting</td></tr>
</tbody></table></div>`, { eyebrow: "Our stakeholders", title: "Who we engage and how" })}
${contactBlock({ source: "stakeholders", topics: ["Community matter", "Feedback or complaint", "Government or regulator", "Something else"], title: "Raise a matter with us", mailLocal: "relations", subject: "Stakeholder engagement" })}`,
  },
];
