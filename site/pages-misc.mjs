import { SITE, EMAILS, email, PRIMARY_EMAIL, ANNOUNCEMENTS, SUBSIDIARIES } from "./data.mjs";
import { esc, wordmark } from "./layout.mjs";
import { hero, band, cards, list, note, table, emailLine, contactBlock, fmtDate } from "./parts.mjs";

const OFFICIAL = `<ul class="list-check">
<li>Website: <strong>lunaneleholdings.com</strong> and its subdomains, such as tech.lunaneleholdings.com</li>
<li>Email: addresses ending in <strong>@lunaneleholdings.com</strong>. Every genuine departmental address is listed in our <a href="/contact/">contact directory</a>; the main address is <a class="mail" href="mailto:${PRIMARY_EMAIL}">${PRIMARY_EMAIL}</a></li>
<li>WhatsApp and phone: <strong>${SITE.phone}</strong></li>
<li>Social media: Lunanele does not yet operate company social-media accounts. Any account claiming to be an official Lunanele account is not ours unless it is listed on this page.</li>
</ul>`;

export default [
  {
    path: "/communications/", title: "Communications Centre", trail: [["News and media", "/media/"], ["Communications centre", "/communications/"]],
    description: "The Lunanele Holdings communications centre: how the group publishes announcements and statements, its editorial approval process and official channels.",
    body: () => `${hero({ eyebrow: "Communications centre", title: "One voice for the group.", lead: "Corporate announcements, founder statements, subsidiary and product updates, educational articles and stakeholder notices are published here and in the media centre." })}
${band(cards([
  { title: "Corporate announcements", text: "Decisions and developments at group level.", href: "/announcements/" },
  { title: "Press releases and founder statements", text: "Formal statements for media and the public.", href: "/media/#releases" },
  { title: "Subsidiary and product updates", text: "News from the five subsidiaries and the product catalogue.", href: "/announcements/" },
  { title: "Media resources", text: "Brand assets, facts and the media enquiry channel.", href: "/media/" },
]), { eyebrow: "What we publish", title: "Publications" })}
${band(`<div class="steps"><div><h3>Draft</h3><p>Content is drafted by staff. AI tools (LunaCore, and LunaMedia when released) may prepare drafts.</p></div><div><h3>Review</h3><p>Facts, figures and any statement about status, regulation or partners are checked against records.</p></div><div><h3>Approve</h3><p>A person with delegated authority approves. AI-generated content is never published without human approval.</p></div><div><h3>Publish and record</h3><p>Content is scheduled, published and the approval kept on record.</p></div></div>`, { alt: true, eyebrow: "Editorial control", title: "How a publication is approved" })}
${band(OFFICIAL + `<p style="margin-top:14px">Communications enquiries: ${emailLine("media", "Corporate communications")}</p>`, { eyebrow: "Official channels", title: "Where Lunanele speaks" })}`,
  },
  {
    path: "/media/", title: "Media Centre", trail: [["News and media", "/media/"]],
    description: "The Lunanele Holdings media centre: press releases, founder statements, official brand assets, group facts and the media enquiry channel.",
    body: () => `${hero({ eyebrow: "Media centre", title: "For journalists and media.", lead: "Verified facts about the group, official brand assets and a direct channel for media enquiries." })}
${band(`<div class="grid two"><div class="card"><h3>Press releases</h3><p>No press releases have been issued yet. Corporate announcements are on the <a class="inline" href="/announcements/">announcements page</a>.</p></div><div class="card"><h3>Founder statements</h3><p>No founder statements have been issued yet. Statements will be published here, dated and signed.</p></div><div class="card"><h3>Corporate videos</h3><p>No corporate videos have been published yet.</p></div><div class="card"><h3>Educational articles</h3><p>Articles on cybersecurity, governance and agriculture will be published here as they are approved.</p></div></div>`, { id: "releases", eyebrow: "Releases and statements", title: "Publications" })}
${band(`<div class="grid two"><div class="card">${table(["Fact", "Detail"], [["Registered name", esc(SITE.legalName)], ["Registration", `CIPC ${SITE.cipc}`], ["Incorporated", SITE.founded], ["Headquarters", "Rustenburg, North West, South Africa"], ["Founder", esc(SITE.founder.name)], ["Subsidiaries", SUBSIDIARIES.map((s) => esc(s.name)).join(", ")]]).replace('class="tablewrap"', 'class="tablewrap" style="margin:0;border:0"')}</div>
<div class="card" id="brand"><h3>Brand assets</h3><img src="/brand/holdings/lunanele-holdings-logo.jpg" alt="Lunanele Holdings logo" width="160" height="160" style="border-radius:10px;margin:8px 0 12px"><p>Lunanele Holdings logo (JPEG, 256 × 256). <a class="inline" href="/brand/holdings/lunanele-holdings-logo.jpg" download>Download</a></p><p class="small">Colours: navy #050C1F, champagne gold #D4B878. Use the logo unaltered, on a dark background, to refer to Lunanele Holdings in editorial content. Each subsidiary uses its own logo; Lunanele Innovation Technology\'s will be added when the approved original file is published.</p></div>
${SUBSIDIARIES.filter((x) => x.logoFull).map((x) => `<div class="card"><h3>${esc(x.name)}</h3><img src="${x.logoFull}" alt="${esc(x.name)} logo" width="160" height="160" style="border-radius:10px;margin:8px 0 12px"><p>${esc(x.name)} logo (JPEG, 512 × 512). <a class="inline" href="${x.logoFull}" download>Download</a></p></div>`).join("")}</div>`, { alt: true, eyebrow: "Media kit", title: "Facts and brand assets" })}
${band(OFFICIAL, { eyebrow: "Official channels", title: "Verify before you publish", lead: "Lunanele statements come only from these channels. Please check any quote attributed to Lunanele against them." })}
${contactBlock({ source: "media", topics: ["Interview request", "Request for comment", "Fact check", "Brand asset request", "Something else"], title: "Media enquiries", mailLocal: "media", subject: "Media enquiry" })}`,
  },
  {
    path: "/announcements/", title: "Corporate Announcements", trail: [["News and media", "/media/"], ["Announcements", "/announcements/"]],
    description: "Corporate announcements, subsidiary updates and product announcements from Lunanele Holdings.",
    body: () => `${hero({ eyebrow: "Corporate announcements", title: "Announcements.", lead: "Dated announcements from the group and its subsidiaries, newest first." })}
${band(`<div class="grid" style="grid-template-columns:1fr">${ANNOUNCEMENTS.map((a, i) => `<article class="card" id="${i === 0 ? "website" : "a" + i}"><p class="eyebrow" style="margin-bottom:6px">${esc(a.type)} · <time datetime="${a.date}">${fmtDate(a.date)}</time></p><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p>${i ? `<a class="more" href="${a.href}">Read more →</a>` : ""}</article>`).join("")}</div>`, { eyebrow: "Latest", title: "All announcements" })}`,
  },
  {
    path: "/careers/", title: "Careers Portal", trail: [["Careers", "/careers/"]],
    description: "Careers at Lunanele Holdings: current vacancies, how we recruit, application requirements and our candidate privacy notice.",
    body: () => `${hero({ eyebrow: "Careers portal", title: "Build a career across five companies.", lead: "Agriculture, infrastructure, technology and finance, governed as one group. When roles open they are published here first." })}
${band(note("<strong>There are no open vacancies at present.</strong> Lunanele has not advertised any positions. Any job offer, interview invitation or request for a fee that claims to come from Lunanele but is not listed on this page is fraudulent. Lunanele never charges candidates for applications, training or placement.", "warn") +
  cards([
    { title: "Departmental opportunities", text: "Future roles in agribusiness operations, infrastructure projects, software engineering, cybersecurity, finance and administration will be listed here by department." },
    { title: "Graduate development", text: "A graduate programme is planned. It is not yet funded or open." },
    { title: "Internships and traineeships", text: "Work-integrated learning, internships and traineeships are planned.", href: "/careers/traineeships/", more: "Traineeship portal" },
  ]), { eyebrow: "Vacancies", title: "Current opportunities" })}
${band(`<div class="steps"><div><h3>Advert</h3><p>Each vacancy is published here with requirements, location and closing date.</p></div><div><h3>Application</h3><p>Apply as the advert describes. You receive a reference number to track your application.</p></div><div><h3>Shortlist and interview</h3><p>Shortlisted candidates are invited by an @lunaneleholdings.com address. Unsuccessful candidates are told.</p></div><div><h3>Checks and offer</h3><p>Qualification, reference and other checks happen only with your consent, before a written offer.</p></div></div>
<div class="prose" style="margin-top:28px"><h3>Application requirements</h3><p>Each advert lists its own requirements. Typically: a CV, a short motivation, and copies of qualifications at a later stage. Do not send identity documents or certificates until we ask for them.</p><h3>Application status</h3><p>Online status tracking will open with the first advertised vacancy. Until then, quote your reference number when you write to us.</p></div>`, { alt: true, eyebrow: "Recruitment procedure", title: "How we recruit" })}
${band(`<div class="prose" id="candidate-privacy"><p>When you apply, ${esc(SITE.legalName)} processes your contact details, CV, qualifications and interview notes to assess your application (POPIA section 11). Only people involved in the recruitment see them. We do not use AI to make hiring decisions. Unsuccessful applications are deleted after the recruitment process closes unless you agree that we may keep them for future roles. You have the rights described on the <a href="/popia/">POPIA page</a>. Version 1.0, effective 10 December 2026.</p></div>`, { eyebrow: "Candidate privacy notice", title: "How we handle your application" })}
${contactBlock({ source: "careers", topics: ["Register interest in future roles", "Question about recruitment", "Report a fake job offer"], title: "Register your interest", lead: "Tell us your field and the kind of role you want. Please do not attach or paste a CV or ID number: we will ask for documents when a suitable vacancy opens.", mailLocal: "careers", subject: "Careers" })}`,
  },
  {
    path: "/careers/traineeships/", title: "Internship and Traineeship Portal", trail: [["Careers", "/careers/"], ["Internships and traineeships", "/careers/traineeships/"]],
    description: "Internships, traineeships and work-integrated learning at Lunanele Holdings: what is planned, eligibility and how to register interest.",
    body: () => `${hero({ eyebrow: "Internship and traineeship portal", title: "Learning on real work.", lead: "Lunanele plans to offer internships, traineeships and work-integrated learning placements across its companies." })}
${band(note("<strong>No programme is open yet, and no funding has been secured.</strong> No stipends, placements or learnerships are currently on offer. When a programme is approved and funded, its intake, stipend, duration and requirements will be published here.", "warn") +
  cards([
    { title: "Work-integrated learning", text: "For TVET and university students who need workplace experience to complete a qualification." },
    { title: "Internships", text: "For recent graduates in technology, engineering, agriculture, finance and administration." },
    { title: "Traineeships", text: "Structured on-the-job training, including in cybersecurity and agricultural operations." },
  ]), { eyebrow: "Planned programmes", title: "What we are preparing" })}
${band(`<div class="prose"><p>Trainees will work under supervision and will not have access to confidential reports, personal information beyond what their role requires, or restricted group systems.</p></div>`, { alt: true, eyebrow: "Safeguards", title: "How trainees are supervised" })}
${contactBlock({ source: "traineeships", topics: ["Register interest: work-integrated learning", "Register interest: internship", "Register interest: traineeship", "Institution or training partner"], title: "Register your interest", lead: "Tell us your institution, field of study and when you need a placement. Please do not send ID numbers or documents.", mailLocal: "careers", subject: "Traineeships" })}`,
  },
  {
    path: "/procurement/", title: "Supplier and Procurement Portal", trail: [["Procurement", "/procurement/"]],
    description: "The Lunanele Holdings supplier and procurement portal: supplier categories, expressions of interest, procurement notices and how suppliers are verified.",
    body: () => `${hero({ eyebrow: "Supplier and procurement portal", title: "Supply the group.", lead: "We buy fairly, document our choices and pay on the terms we agree. Register your interest and we will contact you when a matching requirement arises." })}
${band(note("<strong>Registering does not create a contract or approved-supplier status.</strong> It does not guarantee orders, purchase orders or an invitation to quote. A supplier is approved only after verification, and an order exists only once a written purchase order or contract is issued by an authorised person.", "warn") +
  cards([
    { title: "Agricultural supply", text: "Produce, eggs and livestock; seed, feed, fertiliser and chemicals; equipment; transport and cold-chain logistics." },
    { title: "Infrastructure contractors", text: "Civil, building, electrical and solar contractors; engineers; plant hire; materials." },
    { title: "Technology suppliers", text: "Hardware, connectivity, software licences, cloud services and specialist security services." },
    { title: "Professional services", text: "Legal, audit, accounting, company secretarial, training and consulting." },
    { title: "Institutional procurement partnerships", text: "Partnering on public and private tenders, using our Tender Intelligence service.", href: "/products/tender-intelligence/", more: "Tender Intelligence" },
  ]), { eyebrow: "Supplier categories", title: "What we buy" })}
${band(`<div class="steps"><div><h3>Express interest</h3><p>Use the form below: company, category, regions and capacity. No documents yet.</p></div><div><h3>Requirement arises</h3><p>We invite suitable registered suppliers to quote or tender.</p></div><div><h3>Verification</h3><p>Before appointment we verify company registration, Central Supplier Database (CSD) number, tax compliance status, B-BBEE status and banking details (confirmed by a bank letter, never by email alone).</p></div><div><h3>Appointment</h3><p>A written purchase order or contract, approved under group delegations.</p></div></div>
${note("<strong>Fraud warning.</strong> Lunanele never asks suppliers to pay a registration fee, and never changes its own banking details by email. Confirm any request to change payment details by calling " + SITE.phone + ".", "stop")}`, { alt: true, eyebrow: "Process and verification", title: "From registration to appointment" })}
${band(`<p class="lead">There are no open procurement notices at present. Notices will be published here with scope, requirements and closing dates.</p>`, { eyebrow: "Procurement notices", title: "Open notices" })}
${contactBlock({ source: "procurement", topics: ["Supplier registration: agricultural", "Supplier registration: infrastructure contractor", "Supplier registration: technology", "Supplier registration: professional services", "Procurement enquiry", "Institutional procurement partnership"], title: "Register your interest as a supplier", lead: "In your message, include your company name and registration number, CSD number if you have one, category, regions served and capacity. Do not send banking details.", subject: "Supplier registration" })}`,
  },
  {
    path: "/support/", title: "Customer Support", trail: [["Products", "/products/"], ["Customer support", "/support/"]],
    description: "Customer support for Lunanele products and services: how to get help, service status and account sign-in.",
    body: () => `${hero({ eyebrow: "Customer support", title: "Help with our products and services.", lead: "Existing customers can sign in to their account, check service status, or contact us. We aim to reply within five business days." })}
${band(cards([
  { title: "Sign in to your account", text: "Luna Cybersecurity customer accounts.", href: "/app/login", more: "Sign in" },
  { title: "Service status", text: "Whether our public services are running.", href: "/status/", more: "Check status" },
  { title: "Product catalogue", text: "Product details, status and documentation.", href: "/products/", more: "Browse products" },
  { title: "Security concern", text: "Report a vulnerability or a suspected incident.", href: "/report/security/", more: "Report" },
]), { eyebrow: "Self-service", title: "Start here" })}
${contactBlock({ source: "support", topics: ["Luna Cybersecurity account", "LunaCore", "FlockSphere 360", "Tender Intelligence", "Device Management System", "Billing", "Something else"], title: "Contact support", lead: "Tell us the product, your account email and what happened. Never send passwords.", subject: "Customer support" })}`,
  },
  {
    path: "/status/", title: "Software Service Status", trail: [["Products", "/products/"], ["Service status", "/status/"]],
    description: "Live service status of Lunanele Holdings public software services: website, enquiries, Luna Cybersecurity gateway and email notifications.",
    body: () => `${hero({ eyebrow: "Software service status", title: "Service status.", lead: "Checked live each time this page loads." })}
${band(`<div id="status-board" class="card" style="max-width:760px">
${[["website", "Website (lunaneleholdings.com)"], ["enquiries", "Enquiry forms and records"], ["gateway", "Luna Cybersecurity and technology products (tech.lunaneleholdings.com)"], ["email", "Email notifications to the relations office"]].map(([k, l]) => `<div class="status-row" data-component="${k}"><span>${l}</span><span class="state"><span class="dot"></span>Checking…</span></div>`).join("")}
<p class="small muted" id="status-checked" style="margin-top:14px" aria-live="polite">Checking…</p></div>
<noscript><p class="note">This page needs JavaScript to check services. The raw result is at <a href="/api/status">/api/status</a>.</p></noscript>
${note("Planned and in-development products are not monitored here because they are not in service. Report a problem through <a href=\"/support/\">customer support</a>.")}`, { eyebrow: "Components", title: "Current status" })}`,
  },
  {
    path: "/contact/", title: "Contact Directory", trail: [["Contact", "/contact/"]],
    description: "Contact Lunanele Holdings: verified email, WhatsApp, address and the purpose of every public contact channel.",
    body: () => `${hero({ eyebrow: "General contact directory", title: "Contact the group.", lead: "Every department has its own address. Every enquiry is read by a person." })}
${band(`<div class="grid"><div class="card"><p class="eyebrow" style="margin:0">Email (verified)</p><p style="margin-top:6px"><a class="mail" href="mailto:${PRIMARY_EMAIL}">${PRIMARY_EMAIL}</a></p></div><div class="card"><p class="eyebrow" style="margin:0">WhatsApp and phone</p><p style="margin-top:6px"><a class="prose-link" href="${SITE.whatsapp}" target="_blank" rel="noopener">${SITE.phone}</a></p></div><div class="card"><p class="eyebrow" style="margin:0">Address</p><p style="margin-top:6px;color:var(--text)">${esc(SITE.address)}</p></div></div>`, { eyebrow: "Main channels", title: "Reach us" })}
${band(table(["Department", "Status", "Address"], EMAILS.filter((e) => !e.legacy).map((e) => [`<a href="${e.page}">${esc(e.dept)}</a><br><small>${esc(e.purpose)}</small>`, e.verified ? '<span class="tag live">Active</span>' : e.confidential ? '<span class="tag restricted">Not yet open</span>' : '<span class="tag planned">Being activated</span>', e.verified ? `<a class="mail" href="mailto:${email(e.local)}">${email(e.local)}</a>` : e.confidential ? "Follow the instructions on the linked page" : `Use ${PRIMARY_EMAIL} meanwhile`])) +
  note("Each address was switched on only after a test message confirmed it reaches the right person. Whistleblowing and data-breach reports go only to a separate confidential inbox, never to the relations office or a shared system. If you are unsure which address to use, write to " + PRIMARY_EMAIL + "."), { alt: true, eyebrow: "Directory", title: "Contact channels by purpose" })}
${contactBlock({ source: "contact", topics: ["General enquiry", "Business or government partnership", "Our products and services", "Supplier or vendor", "Careers", "Media", "Privacy or PAIA request", "Something else"], title: "Send an enquiry" })}`,
  },
  {
    path: "/report/", title: "Report a Concern", trail: [["Report a concern", "/report/"]],
    description: "Report a concern to Lunanele Holdings: whistleblowing, data breaches, cybersecurity incidents, fraud, impersonation, abuse and privacy complaints.",
    body: () => `${hero({ eyebrow: "Confidential reporting", title: "Report a concern.", lead: "Each kind of report has its own route so that sensitive information reaches only the people who are authorised to see it." })}
${band(cards([
  { title: "Whistleblowing", text: "Suspected wrongdoing, corruption, unethical or unlawful conduct inside the group.", href: "/report/whistleblowing/", more: "Whistleblowing" },
  { title: "Data breach", text: "You believe personal information held by Lunanele has been lost, exposed or accessed without authority.", href: "/report/data-breach/", more: "Report a breach" },
  { title: "Cybersecurity incident or vulnerability", text: "A security weakness in our websites or products, or an attack involving them.", href: "/report/security/", more: "Security reporting" },
  { title: "Fraud and impersonation", text: "Someone using the Lunanele name: fake invoices, jobs, investments or accounts.", href: "/fraud-awareness/", more: "Fraud awareness" },
  { title: "Abuse", text: "Spam, phishing or abusive use of a Lunanele domain or service.", href: "/report/security/#abuse", more: "Report abuse" },
  { title: "Privacy complaints", text: "How we handled your personal information.", href: "/popia/", more: "POPIA rights" },
]), { eyebrow: "Choose a route", title: "What do you want to report?" })}
${band(note("<strong>Emergencies.</strong> If someone is in danger, contact the South African Police Service on 10111 first."), { alt: true })}`,
  },
  {
    path: "/report/whistleblowing/", title: "Whistleblowing", trail: [["Report a concern", "/report/"], ["Whistleblowing", "/report/whistleblowing/"]],
    description: "How to report suspected wrongdoing at Lunanele Holdings confidentially, and your protections under the Protected Disclosures Act.",
    body: () => `${hero({ eyebrow: "Whistleblowing", title: "Speak up safely.", lead: "If you suspect wrongdoing in the Lunanele group, you can report it. You are protected by law when you make a disclosure in good faith." })}
${band(note("<strong>Do not use the website forms or any other Lunanele address for a whistleblowing report.</strong> Only the confidential address below reaches the person authorised to receive reports; it is kept separate from the group's shared mailboxes.", "stop") +
`<div class="prose"><h3>How to report</h3><p>Email ${emailLine("whistleblowing", "Confidential report")}. Describe what happened, who was involved, when and where, and any evidence that exists. You may report anonymously by writing from an email account that does not identify you; if you do, check that account for questions, because we cannot otherwise follow up.</p>
<p>If you would rather agree a different secure way to talk first, send a short message to the same address saying only how and when you can be safely contacted.</p>
<h3>Reporting outside the group</h3><p>The Protected Disclosures Act 26 of 2000 also protects disclosures made in good faith to bodies such as the <a href="https://www.pprotect.org/">Public Protector</a> or the Auditor-General, and to a legal adviser. Criminal matters can be reported to the South African Police Service.</p>
<h3>Our commitments</h3><ul><li>Reports are seen only by the founder or a person specifically authorised by the board, never by trainees, general staff or AI tools.</li><li>Your identity is kept confidential unless the law requires otherwise or you agree.</li><li>No one will be victimised for a report made in good faith.</li><li>Each report receives a case reference and a record of how it was handled.</li></ul></div>`, { eyebrow: "Confidential reporting", title: "How to make a report" })}`,
  },
  {
    path: "/report/data-breach/", title: "Data Breach Reporting", trail: [["Report a concern", "/report/"], ["Data breach", "/report/data-breach/"]],
    description: "How to report a suspected personal-information breach involving Lunanele Holdings, and how to complain to the Information Regulator.",
    body: () => `${hero({ eyebrow: "Data breach reporting", title: "Report a suspected data breach.", lead: "If you believe personal information held by Lunanele or one of its subsidiaries has been lost, exposed or accessed without authority, tell us quickly." })}
${band(note("<strong>Use only the breach-reporting address below.</strong> Do not send breach reports through the website forms or any other Lunanele address, and do not attach the exposed personal information itself.", "stop") +
`<div class="prose"><h3>How to report</h3><p>Email ${emailLine("databreach", "Data breach report")}. Say what information is affected, where and when you saw it, and how to reach you. Describe exposed data instead of copying it; we will ask for anything else we need through a secure route.</p>
<h3>What we will do</h3><ul><li>Assess and contain the breach.</li><li>Notify the Information Regulator and affected people as soon as reasonably possible, as POPIA section 22 requires.</li><li>Record the incident with a case reference.</li></ul>
<h3>Complaining to the regulator</h3><p>You may also report or complain directly to the <a href="https://inforegulator.org.za/">Information Regulator</a>.</p></div>`, { eyebrow: "Breach reporting", title: "What to do" })}`,
  },
  {
    path: "/report/security/", title: "Security and Abuse Reporting", trail: [["Report a concern", "/report/"], ["Security and abuse", "/report/security/"]],
    description: "Report a security vulnerability, cybersecurity incident or abuse involving Lunanele Holdings websites and services. Coordinated disclosure policy.",
    body: () => `${hero({ eyebrow: "Security and abuse reporting", title: "Help us keep our systems safe.", lead: "We welcome reports of vulnerabilities in our websites and products, and of abuse involving our domains." })}
${band(`<div class="prose"><h3>How to report</h3><p>Email ${emailLine("security", "Security report")} with the subject “Security report”. Describe the issue, the affected address and how to reproduce it. Do not include personal data you may have seen; describe it instead. Our machine-readable contact is at <a href="/.well-known/security.txt">/.well-known/security.txt</a>.</p>
<h3>Rules for testing</h3><ul><li>Test only lunaneleholdings.com and its subdomains, and only to the extent needed to show the issue.</li><li>Do not access, change or delete other people's data, disrupt services, or use social engineering or physical attacks.</li><li>Give us reasonable time to fix the issue before disclosing it.</li></ul>
<p>Testing outside these rules may be an offence under the Cybercrimes Act 19 of 2020. We will not pursue good-faith researchers who follow them.</p>
<h3 id="abuse">Abuse and phishing</h3><p>If you received spam or phishing that appears to come from a Lunanele address, forward it as an attachment with the subject “Abuse report”, and read our <a href="/fraud-awareness/">fraud awareness</a> guidance.</p>
<h3>Our own security testing</h3><p>Lunanele runs active security assessments for clients only with written authorisation and an agreed scope.</p></div>`, { eyebrow: "Coordinated disclosure", title: "Reporting a vulnerability" })}`,
  },
  {
    path: "/fraud-awareness/", title: "Fraud and Impersonation Awareness", trail: [["Report a concern", "/report/"], ["Fraud awareness", "/fraud-awareness/"]],
    description: "Protect yourself from fraud using the Lunanele name: official channels, common scams, and how to verify and report impersonation.",
    body: () => `${hero({ eyebrow: "Fraud and impersonation awareness", title: "Is it really Lunanele?", lead: "Criminals sometimes use the names of real companies. Check every unexpected request against this page." })}
${band(OFFICIAL, { eyebrow: "Official channels", title: "How Lunanele contacts you" })}
${band(list([
  "<strong>Lunanele never</strong> asks for fees to apply for a job, traineeship, supplier registration or tender.",
  "<strong>Lunanele never</strong> offers investments, forex trading accounts, deposits or guaranteed returns to the public.",
  "<strong>Lunanele never</strong> changes its banking details by email or WhatsApp alone. Confirm by calling " + SITE.phone + ".",
  "<strong>Lunanele never</strong> uses personal email addresses (for example Gmail) for official business with customers and suppliers.",
  "<strong>Lunanele never</strong> runs security tests on your systems without your written authorisation.",
  "No unofficial person is authorised to represent Lunanele or its founder in negotiations or to collect money on its behalf.",
]), { alt: true, eyebrow: "Know the signs", title: "What we never do" })}
${contactBlock({ source: "fraud", topics: ["Report impersonation", "Verify a message or invoice", "Report a fake job or investment offer"], title: "Verify or report", lead: "Forward or describe the message and we will confirm whether it is genuine. Do not pay or share information until we reply." })}`,
  },
  {
    path: "/404.html", title: "Page not found", noindex: true, sitemap: false,
    description: "The page you were looking for on the Lunanele Holdings website could not be found.",
    body: () => `${hero({ eyebrow: "404", title: "We could not find that page.", lead: "It may have moved. Try the menu, or start from one of these.", ctas: [["Home", "/"], ["Contact directory", "/contact/", true], ["Product catalogue", "/products/", true]] })}`,
  },
];
