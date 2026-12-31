import { SITE, SUBSIDIARIES, PRODUCTS, ANNOUNCEMENTS, PROGRESS, PRIMARY_EMAIL, SOCIAL } from "./data.mjs";
import { wordmark, esc, icon, orgLd } from "./layout.mjs";
import { hero, band, cards, list, note, contactBlock, emailLine, statusTag, fmtDate, glassStage } from "./parts.mjs";

// Founder's message on the homepage. DRAFT words written for Wesley's approval (30 Dec 2026);
// only facts already on this site. Do not publish changes to it without his approval.
const FOUNDER_MESSAGE = [
  "I started Lunanele in Rustenburg in 2025 to build South African companies that last: in food, in the infrastructure that stores and moves it, in the technology that protects it, and in the careful management of our own capital.",
  "We are a young group. Lunanele Technology already offers Luna Cybersecurity, including a free security check, and our other companies are building their first partnerships and projects. We will only tell you what is true about our companies, and each one will grow as fast as its people, controls and capital allow.",
  "If you are a partner, a supplier, a customer or someone who wants to build with us, I would be glad to hear from you.",
];

const monthYear = (ym) => new Date(ym + "-01T00:00:00Z").toLocaleDateString("en-ZA", { month: "long", year: "numeric", timeZone: "UTC" });

const GENERAL_TOPICS = ["Business or government partnership", "Our products and services", "Supplier or vendor", "Careers", "Media", "Something else"];

const siteLd = { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE.origin + "/#website", name: "Lunanele Holdings", alternateName: SITE.legalName, url: SITE.origin + "/", publisher: { "@id": SITE.origin + "/#organization" }, inLanguage: "en-ZA" };

const subsidiaryCards = () => cards(SUBSIDIARIES.map((s) => ({ top: wordmark(s), text: esc(s.summary), href: s.path, more: `Visit ${s.short}` })));

export default [
  {
    path: "/", fullTitle: "Lunanele Holdings | South African holding company",
    title: "Lunanele Holdings",
    description: "Lunanele Holdings (Pty) Ltd is a diversified South African holding company. It owns and governs five subsidiaries in agribusiness, infrastructure, technology, capital and financial-markets research.",
    ogDescription: "Five South African companies in agribusiness, infrastructure, technology and capital, governed from Rustenburg. Start with Luna Cybersecurity's free security check.",
    jsonld: [siteLd],
    body: () => `${hero({ home: true, eyebrow: "Diversified South African holding company", title: 'Building <span style="white-space:nowrap">long-term</span> value across five companies.',
      lead: "Lunanele Holdings owns and governs South African companies in agribusiness, infrastructure, technology and capital. The holding company sets direction, governance and capital discipline; each subsidiary runs its own sector.",
      ctas: [["Explore the group →", "/subsidiaries/"], ["Contact the group", "/contact/", true]],
      facts: [[`CIPC Reg. ${SITE.cipc}`, "Incorporated 2025"], ["5 subsidiaries", "Owned by the holding company"], ["Rustenburg", "North West, South Africa"]] })}
${band(subsidiaryCards(), { id: "group", eyebrow: "The group", title: "Five companies. One long-term plan.", lead: "Each company has a clear mandate and its own customers and partners." })}
${band(`<div class="grid two" style="align-items:center">
  <div>${glassStage({ motif: "shield", tint: "tech", alt: "Moving frosted-glass panel with a gold shield outline on drifting cyan and violet light" })}</div>
  <div>
    <p class="lead" style="margin-top:0">Luna Cybersecurity, from Lunanele Technology, shows your organisation the way an attacker sees it from the outside: whether your email can be forged in your name, whether your website is missing basic protections, and what to fix first.</p>
    ${list(["Free for one domain, with a plain-language report", "Reads only public DNS and website information for the domain you enter", "To protect other people's domains, it checks a domain only after its owner adds one short DNS record, which the check shows you", "Paid plans cover more domains and add deeper checks, from R499 a month"])}
    <div class="ctas"><a class="btn" href="/security">Run the free check →</a><a class="btn ghost" href="/products/luna-cybersecurity/">See plans and prices</a></div>
  </div>
</div>`, { id: "security-check", eyebrow: "Free security check", title: "Is your organisation easy to impersonate?" })}
${band(`<figure class="founder">
  <blockquote>
    <p>${FOUNDER_MESSAGE.map(esc).join("</p><p>")}</p>
  </blockquote>
  <figcaption><span class="mark">${icon("holdings")}</span><span><b>${esc(SITE.founder.name)}</b><small>Founder and Executive Chairperson, Lunanele Holdings</small></span></figcaption>
</figure>`, { alt: true, id: "founder", eyebrow: "A message from our founder", title: "Why we are building Lunanele." })}
${band(`<div class="grid">${[
  ["About the group", "Who we are, how the group is organised and the principles we hold ourselves to.", "/about/"],
  ["Governance and compliance", "How the group is governed, the laws it follows and its public documents.", "/governance/"],
  ["Technology products", "Luna Cybersecurity and the other products of Lunanele Technology.", "/products/"],
  ["Procurement and suppliers", "How to register interest as a supplier or contractor, and how we buy.", "/procurement/"],
  ["Careers and traineeships", "How we recruit, our candidate privacy notice and future opportunities.", "/careers/"],
  ["Report a concern", "Fraud, impersonation, security issues, privacy complaints and whistleblowing.", "/report/"],
].map(([t, p, h]) => `<div class="card link"><h3><a href="${h}">${t}</a></h3><p>${p}</p><a class="more" href="${h}">Open →</a></div>`).join("")}</div>`, { alt: true, eyebrow: "Institutional information", title: "Everything in one place." })}
${band(`<ol class="progress">${PROGRESS.map((p) => `<li${p.now ? ' class="now"' : ""}><time datetime="${p.date}">${p.now ? "Now · " + esc(monthYear(p.date)) : fmtDate(p.date)}</time><p>${esc(p.text)}${p.href ? ` <a class="prose-link" href="${p.href}">More →</a>` : ""}</p></li>`).join("")}</ol><p style="margin-top:22px"><a class="prose-link" href="/announcements/">All announcements →</a></p>`, { id: "progress", eyebrow: "What we're working on", title: "Progress, dated and checked.", lead: "A short record of what the group has actually done. We add a line only when it has happened." })}
${band(`<div class="steps">
  <div><h3>Send an enquiry</h3><p>Use the form below, WhatsApp or email. It takes about two minutes.</p></div>
  <div><h3>We reply within five business days</h3><p>A member of our team replies and puts you in touch with the right company.</p></div>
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
  <p>The holding company does not trade with customers. It sets the group's direction, oversees its companies and makes sure each one is run responsibly.</p>
  <h3>What the subsidiaries do</h3>
  <p>Each subsidiary runs its own sector with its own customers, suppliers and partners. Read about each one on the <a href="/subsidiaries/">subsidiaries page</a>.</p>
  <h3>Where we are today</h3>
  <p>Lunanele is a young group. Lunanele Technology offers the Luna Cybersecurity System, including a free external security check. Agribusiness and Infrastructure are building their first partnerships and projects.</p>
</div>`, { eyebrow: "Overview", title: "How the group works" })}
${band(cards([
  { title: "Integrity", text: "We say what is true about our companies and products." },
  { title: "Stewardship", text: "We use the group's resources carefully and build for the long term." },
  { title: "Accountability", text: "Every company in the group knows who is responsible for what, and answers for it." },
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
  <div class="card"><div class="wordmark"><span class="mark">${icon("holdings")}</span><span class="name">${esc(SITE.founder.name)}<small>Founder and Executive Chairperson</small></span></div>
    <p>Founded Lunanele Holdings in 2025 and serves as its director. Sets the group's strategy and is accountable for the group's conduct.</p>
    <p class="small" style="margin-top:12px">Lunanele will never ask you to pay money into a personal bank account or to deal with someone claiming to act for the founder outside the official channels on this website. <a class="prose-link" href="/fraud-awareness/">Fraud awareness</a></p></div>
  <div class="card"><h3>Subsidiary leadership</h3><p>The founder leads each subsidiary through the holding company. Senior appointments will be announced here when they are made.</p></div>
</div>`, { eyebrow: "Leadership", title: "The founder" })}
${band(`<div class="prose"><p>The executive office handles correspondence for the founder, governance matters and requests from government, institutions and partners.</p><p style="margin-top:14px"><strong>Executive office:</strong> ${emailLine("chairperson", "Executive office")}</p><p class="small muted" style="margin-top:10px">Requests for meetings, speaking engagements or interviews: please say who you represent, the purpose and the dates you have in mind.</p></div>`, { alt: true, eyebrow: "Executive office", title: "Contacting the executive office" })}`,
  },
  {
    path: "/group-structure/", title: "Group Structure", trail: [["About", "/about/"], ["Group structure", "/group-structure/"]],
    description: "The group structure of Lunanele Holdings (Pty) Ltd and its five subsidiaries, with each company's mandate and current stage.",
    body: () => `${hero({ eyebrow: "Group structure", title: "One holding company. Five subsidiaries.", lead: "The holding company owns each of its subsidiaries. Each subsidiary runs its own sector." })}
${band(`<div class="org" role="img" aria-label="Organisation chart: Lunanele Holdings at the top, with five subsidiaries below">
  <div class="node"><b>Lunanele Holdings (Pty) Ltd</b><span>CIPC Reg. ${SITE.cipc} · Holding company</span></div>
  <div class="stem"></div>
  <div class="row">${SUBSIDIARIES.map((s) => `<a class="node" href="${s.path}"><b>${esc(s.name.replace("Lunanele ", ""))}</b><span>${esc(s.sector)}</span></a>`).join("")}</div>
</div>
<p class="small muted" style="margin-top:18px;text-align:center">Select a company to read its mandate.</p>`, { eyebrow: "Organisation chart", title: "How the group fits together" })}
${band(`<div class="tablewrap"><table><thead><tr><th scope="col">Company</th><th scope="col">What it does</th></tr></thead><tbody>${SUBSIDIARIES.map((s) => `<tr><td><a class="prose-link" href="${s.path}">${esc(s.name)}</a></td><td>${esc(s.summary)}</td></tr>`).join("")}</tbody></table></div>`, { alt: true, eyebrow: "Companies", title: "Mandates at a glance" })}`,
  },
  {
    path: "/strategy/", title: "Corporate Strategy", trail: [["About", "/about/"], ["Corporate strategy", "/strategy/"]],
    description: "The corporate strategy of Lunanele Holdings: an integrated value chain across food, infrastructure, technology and capital, starting in the North West.",
    body: () => `${hero({ eyebrow: "Corporate strategy", title: "An integrated group, built for the long term.", lead: "Our strategy is to own more of the value chains South Africa depends on, starting in the North West." })}
${band(cards([
  { title: "1. Integrate the value chain", text: "Agribusiness produces and distributes food; Infrastructure builds the storage, cold chain and energy it needs; Technology provides the software and cybersecurity; Capital looks after the group's own funds." },
  { title: "2. Grow responsibly", text: "Each company grows only as fast as its people, controls and capital allow." },
  { title: "3. Local first", text: "Rustenburg and the North West first: local suppliers, local employment and skills development." },
  { title: "4. Act lawfully", text: "Activities that need a licence or approval are not offered until the requirement is met." },
]), { eyebrow: "Strategic pillars", title: "Four pillars" })}`,
  },
  {
    path: "/investors/", title: "Investor and Institutional Relations", trail: [["About", "/about/"], ["Investor and institutional relations", "/investors/"]],
    description: "Investor and institutional relations at Lunanele Holdings: a private company that does not offer shares or investments to the public, and how institutions can engage.",
    body: () => `${hero({ eyebrow: "Investor and institutional relations", title: "A private company, engaging institutions directly.", lead: "Lunanele Holdings is a private company. Its shares are not listed and are not offered to the public." })}
${band(`${note("<strong>Important.</strong> Lunanele Holdings and its subsidiaries do not offer shares, investment products, deposits or returns to members of the public. Anyone who offers you an investment “in Lunanele” is not acting for us. Please report it on the <a href=\"/fraud-awareness/\">fraud awareness page</a>.", "stop")}
<div class="prose"><h3>Who this page is for</h3>
<p>Banks, government departments and agencies, municipalities, auditors, verification agencies and established companies considering a partnership or joint venture with the group or one of its subsidiaries.</p>
<h3>What we can share</h3>
<p>On request and under a mutual non-disclosure agreement where appropriate: company registration documents, a group overview, details of a specific project and the relevant subsidiary's credentials. Confidential records are shared only where there is a legitimate need and a legal basis.</p></div>`, { eyebrow: "Our position", title: "What to know first" })}
${contactBlock({ source: "investors", topics: ["Institutional or government engagement", "Bank or financial institution", "Joint venture or project partnership", "Verification or audit request", "Something else"], title: "Institutional enquiries", subject: "Institutional relations" })}`,
  },
  {
    path: "/partnerships/", title: "Strategic Partnerships", trail: [["About", "/about/"], ["Strategic partnerships", "/partnerships/"]],
    description: "Strategic partnerships with Lunanele Holdings and its subsidiaries: who we partner with and how to propose a partnership.",
    body: () => `${hero({ eyebrow: "Strategic partnerships", title: "Partners who share a long-term view.", lead: "We look for partners whose strengths complement one of our companies, and who want a relationship measured in years." })}
${band(cards([
  { title: "Agriculture partners", text: "Farmers, community trusts with land, landowners, processors, retailers, wholesalers and input suppliers.", href: "/agriculture/#partners", more: "Agribusiness partnerships" },
  { title: "Infrastructure partners", text: "Contractors, developers, engineering firms, municipalities, mines and industrial operators.", href: "/infrastructure/#enquiries", more: "Infrastructure partnerships" },
  { title: "Technology partners", text: "Resellers, integrators, managed-service providers and organisations that want to use our products.", href: "/technology/", more: "Technology partnerships" },
  { title: "Institutional partners", text: "Government, development agencies, universities and training providers, including for traineeships.", href: "/investors/", more: "Institutional relations" },
]), { eyebrow: "Who we partner with", title: "Partnership areas" })}
${band(`<div class="steps"><div><h3>Introduce yourself</h3><p>Who you are, what you propose and which company it concerns.</p></div><div><h3>Initial review</h3><p>The relevant company reviews fit, capacity and any regulatory considerations.</p></div><div><h3>Due diligence and NDA</h3><p>Both sides verify each other and sign a mutual NDA before detailed documents are shared.</p></div><div><h3>Written agreement</h3><p>No partnership exists until a written agreement is signed.</p></div></div>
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
<tr><td>Customers</td><td>Reliable service, honest product information, privacy</td><td>Customer support and the privacy centre</td></tr>
<tr><td>Government and regulators</td><td>Compliance, cooperation, accurate information</td><td>Executive office; timely statutory filings</td></tr>
<tr><td>Partners</td><td>Shared goals, transparency</td><td>Written agreements and regular reporting</td></tr>
</tbody></table></div>`, { eyebrow: "Our stakeholders", title: "Who we engage and how" })}
${contactBlock({ source: "stakeholders", topics: ["Community matter", "Feedback or complaint", "Government or regulator", "Something else"], title: "Raise a matter with us", mailLocal: "relations", subject: "Stakeholder engagement" })}`,
  },
];
