// Single source of truth for facts shown on lunaneleholdings.com.
// Rule: only verified facts. Anything not verified is labelled as such, never implied.
// Sources checked 10 Dec 2026: live site, lunanele-holdings-db (entities, appointments, policies,
// documents), lunanele-products-db (products), lunanele-ai and lcis-luna repositories.

export const SITE = {
  origin: "https://lunaneleholdings.com",
  name: "Lunanele Holdings",
  legalName: "Lunanele Holdings (Pty) Ltd",
  cipc: "2025/777178/07",
  founded: "2025",
  address: "363 Reutlwile Zone 2, Zinniaville, Rustenburg, North West, 0300, South Africa",
  addressParts: { street: "363 Reutlwile Zone 2, Zinniaville", city: "Rustenburg", region: "North West", postcode: "0300", country: "ZA" },
  phone: "+27 63 419 5979",
  phoneE164: "+27634195979",
  whatsapp: "https://wa.me/27634195979",
  ga4: "G-3S1HQHGB6S",
  updated: "2026-12-11",
  founder: { name: "Wesley Welile Limekaya", role: "Founder and Director, Lunanele Holdings (Pty) Ltd" },
};

// ---------------------------------------------------------------------------------------------
// Public email directory.
// 11 Dec 2026: all 38 register addresses routed in Google Workspace (recipient address maps) and
// confirmed with test messages; whistleblowing@ and databreach@ reach only the confidential inbox.
// The 7 legacy addresses are not routed and are no longer referenced by any page.
// verified: true  -> the mailbox is confirmed to send and receive (relations@ is the group's live
//                    Google Workspace mailbox and the website's enquiry email target).
// verified: false -> listed in the mandate but its Cloudflare Email Routing rule could not be read
//                    (no Cloudflare API access on 10 Dec 2026). The site shows its purpose but does
//                    NOT publish it as a working address. Set verified: true once a test message has
//                    been sent to it and received by the right person.
// confidential: true -> must only route to the authorised confidential destination. Until it is
//                    verified, the site gives no email address at all for these reports.
// ---------------------------------------------------------------------------------------------
export const EMAILS = [
  // The 38-address departmental register (December 2026). Order follows the register.
  { local: "relations", dept: "Stakeholder relations", purpose: "Corporate relations and all general correspondence", page: "/contact/", verified: true },
  { local: "info", dept: "General information", purpose: "General information", page: "/contact/", verified: true },
  { local: "enquiries", dept: "General enquiries", purpose: "General enquiries", page: "/contact/", verified: true },
  { local: "chairperson", dept: "Executive office", purpose: "Office of the chairperson", page: "/leadership/", verified: true },
  { local: "governance", dept: "Corporate governance", purpose: "Corporate governance", page: "/governance/", verified: true },
  { local: "legal", dept: "Legal affairs", purpose: "Legal affairs", page: "/governance/", verified: true },
  { local: "compliance", dept: "Regulatory compliance", purpose: "Regulatory compliance", page: "/compliance/", verified: true },
  { local: "privacy", dept: "Data protection", purpose: "Privacy centre", page: "/privacy-centre/", verified: true },
  { local: "informationofficer", dept: "Information Officer", purpose: "Information Officer (POPIA and PAIA)", page: "/privacy-centre/", verified: true },
  { local: "whistleblowing", dept: "Confidential reporting", purpose: "Confidential whistleblowing reports", page: "/report/whistleblowing/", verified: true, confidential: true },
  { local: "databreach", dept: "Data breach reporting", purpose: "Personal-information breach reports", page: "/report/data-breach/", verified: true, confidential: true },
  { local: "security", dept: "Cybersecurity", purpose: "Cybersecurity and vulnerability reports", page: "/report/security/", verified: true },
  { local: "fraud", dept: "Fraud reporting", purpose: "Fraud and impersonation reports", page: "/fraud-awareness/", verified: true },
  { local: "careers", dept: "Recruitment", purpose: "Careers portal", page: "/careers/", verified: true },
  { local: "hr", dept: "Human resources", purpose: "Human resources", page: "/careers/", verified: true },
  { local: "procurement", dept: "Procurement", purpose: "Procurement", page: "/procurement/", verified: true },
  { local: "suppliers", dept: "Supplier management", purpose: "Supplier registration and management", page: "/procurement/", verified: true },
  { local: "tenders", dept: "Tender management", purpose: "Tender management", page: "/procurement/", verified: true },
  { local: "finance", dept: "Finance", purpose: "Finance", page: "/investors/", verified: true },
  { local: "accounts", dept: "Accounting", purpose: "Accounts payable and receivable", page: "/investors/", verified: true },
  { local: "billing", dept: "Customer billing", purpose: "Customer billing", page: "/support/", verified: true },
  { local: "treasury", dept: "Treasury", purpose: "Treasury", page: "/capital/", verified: true },
  { local: "sales", dept: "Sales", purpose: "Sales, demonstrations and quotes", page: "/products/", verified: true },
  { local: "support", dept: "Customer support", purpose: "Customer support", page: "/support/", verified: true },
  { local: "complaints", dept: "Complaints", purpose: "Complaints", page: "/stakeholders/", verified: true },
  { local: "partnerships", dept: "Strategic partnerships", purpose: "Strategic partnerships", page: "/partnerships/", verified: true },
  { local: "media", dept: "Media relations", purpose: "Media and press centre", page: "/media/", verified: true },
  { local: "marketing", dept: "Marketing", purpose: "Marketing", page: "/communications/", verified: true },
  { local: "government", dept: "Government relations", purpose: "Government relations", page: "/stakeholders/", verified: true },
  { local: "projects", dept: "Project development", purpose: "Project development", page: "/infrastructure/", verified: true },
  { local: "research", dept: "Research", purpose: "Research", page: "/technology/", verified: true },
  { local: "innovation", dept: "Innovation", purpose: "Innovation", page: "/technology/", verified: true },
  { local: "developers", dept: "Developer relations", purpose: "Developer relations", page: "/products/", verified: true },
  { local: "agribusiness", dept: "Agribusiness", purpose: "Lunanele Agribusiness", page: "/agriculture/", verified: true },
  { local: "infrastructure", dept: "Infrastructure", purpose: "Lunanele Infrastructure", page: "/infrastructure/", verified: true },
  { local: "technology", dept: "Technology", purpose: "Lunanele Innovation Technology", page: "/technology/", verified: true },
  { local: "capital", dept: "Capital", purpose: "Lunanele Capital", page: "/capital/", verified: true },
  { local: "fxtrading", dept: "FX Trading", purpose: "Lunanele FX Trading", page: "/fx-trading/", verified: true },
  // Earlier addresses that are already referenced by pages. Kept so no existing page loses its line.
  { local: "office", dept: "Executive office", purpose: "Executive office", page: "/leadership/", verified: false, legacy: true },
  { local: "communications", dept: "Marketing", purpose: "Corporate communications", page: "/communications/", verified: false, legacy: true },
  { local: "stakeholders", dept: "Stakeholder relations", purpose: "Stakeholder engagement", page: "/stakeholders/", verified: false, legacy: true },
  { local: "trainees", dept: "Recruitment", purpose: "Internship and traineeship portal", page: "/careers/traineeships/", verified: false, legacy: true },
  { local: "popia", dept: "Information Officer", purpose: "POPIA enquiries and data subject requests", page: "/popia/", verified: false, legacy: true },
  { local: "paia", dept: "Information Officer", purpose: "Requests for access to information", page: "/paia/", verified: false, legacy: true },
  { local: "abuse", dept: "Cybersecurity", purpose: "Security, abuse and vulnerability reports", page: "/report/security/", verified: false, legacy: true },
];
export const REGISTER_SIZE = 38;

// ---------------------------------------------------------------------------------------------
// Departmental routing of website enquiries. Every enquiry gets one department (a mailbox above).
// The first matching TOPIC rule wins; otherwise the page it came from decides; otherwise
// enquiries@. Confidential reports never reach this table: the API refuses them.
// Until a department mailbox is verified, its enquiries are still emailed to relations@,
// tagged with the department, so nothing is lost.
// ---------------------------------------------------------------------------------------------
export const TOPIC_ROUTES = [
  ["fraud|impersonat|fake job|verify a message", "fraud"],
  ["privacy|paia|popia", "informationofficer"],
  ["security check|vulnerab", "security"],
  ["career|recruit|trainee|internship|work-integrated|future roles", "careers"],
  ["supplier|vendor|subcontractor", "suppliers"],
  ["procurement", "procurement"],
  ["tender", "tenders"],
  ["billing|invoice", "billing"],
  ["support", "support"],
  ["complaint", "complaints"],
  ["interview|request for comment|fact check|brand asset|^media$", "media"],
  ["partner|joint venture|reseller", "partnerships"],
  ["government|municipalit|regulator|institution", "government"],
  ["bank|development finance|funding", "finance"],
  ["verification or audit", "governance"],
  ["demonstration|quote|early-access|register interest|product", "sales"],
];
export const SOURCE_ROUTES = {
  agriculture: "agribusiness", infrastructure: "infrastructure", technology: "technology", capital: "capital",
  product: "sales", products: "sales", support: "support", careers: "careers", traineeships: "careers",
  procurement: "procurement", media: "media", partnerships: "partnerships", stakeholders: "relations",
  investors: "relations", fraud: "fraud",
};
export const DEFAULT_ROUTE = "enquiries";
export const email = (local) => `${local}@lunaneleholdings.com`;
export const PRIMARY_EMAIL = email("relations");

// ---------------------------------------------------------------------------------------------
// Group structure (lunanele-holdings-db.entities). Subsidiary registration numbers are recorded
// as "N/A" and status "to_confirm": the site says so and never invents a number.
// Logos: original artwork supplied 11 Dec 2026 for Agribusiness, Infrastructure, Capital and
// FX Trading. `logo` is the emblem (small sizes), `logoFull` the full lockup (512 × 512).
// Innovation Technology's `logo` stays null until its original file is added under /brand/subsidiaries/.
// ---------------------------------------------------------------------------------------------
export const SUBSIDIARIES = [
  {
    id: "agribusiness", path: "/agriculture/", name: "Lunanele Agribusiness", short: "Agribusiness",
    sector: "Agriculture and food value chain", logo: "/brand/subsidiaries/agribusiness-mark.jpg", logoFull: "/brand/subsidiaries/agribusiness.jpg", logoBrief: "Three-leaf seedling above agricultural field rows",
    scene: "/assets/img/scene-agriculture.svg", sceneAlt: "Crop rows across rolling hills, a barn and silo, a windmill and grazing cattle at sunrise",
    summary: "Crop and livestock production, procurement, storage, cold chain, agro-processing and wholesale distribution, from the North West to South African tables.",
    stage: "Establishing operations", publicFacing: true,
  },
  {
    id: "infrastructure", path: "/infrastructure/", name: "Lunanele Infrastructure", short: "Infrastructure",
    sector: "Civil, energy and industrial infrastructure", logo: "/brand/subsidiaries/infrastructure-mark.jpg", logoFull: "/brand/subsidiaries/infrastructure.jpg", logoBrief: "Four towers with a curved foundation",
    scene: "/assets/img/scene-infrastructure.svg", sceneAlt: "Solar rows, a warehouse, a crane and a power pylon at dusk",
    summary: "Civil works, construction, renewable energy, water infrastructure, warehousing and cold storage, with project feasibility and development.",
    stage: "Establishing operations", publicFacing: true,
  },
  {
    id: "technology", path: "/technology/", name: "Lunanele Innovation Technology", short: "Technology",
    sector: "Software, AI and cybersecurity", logo: null, logoBrief: "Shield, crescent and arrow with the slogan “Guardians of Wealth”",
    scene: "/assets/img/scene-technology.svg", sceneAlt: "Connected network nodes and a shield outline on a navy grid",
    summary: "The group's software, AI and cybersecurity company. It builds the platforms that run the group and a catalogue of products for South African organisations.",
    stage: "Trading: early commercial release", publicFacing: true,
  },
  {
    id: "capital", path: "/capital/", name: "Lunanele Capital", short: "Capital",
    sector: "Group treasury and internal capital management", logo: "/brand/subsidiaries/capital-mark.jpg", logoFull: "/brand/subsidiaries/capital.jpg", logoBrief: "Rising sun behind a mountain peak",
    scene: "/assets/img/scene-capital.svg", sceneAlt: "Three columns of stacked blocks rising on a ruled ledger, labelled treasury, income and growth",
    summary: "Treasury, liquidity, capital allocation and project-funding evaluation for the Lunanele group, using the group's own capital only.",
    stage: "Internal group mandate", publicFacing: true,
  },
  {
    id: "fx-trading", path: "/fx-trading/", name: "Lunanele FX Trading", short: "FX Trading",
    sector: "Financial-markets research (internal)", logo: "/brand/subsidiaries/fx-trading-mark.jpg", logoFull: "/brand/subsidiaries/fx-trading.jpg", logoBrief: "Trading candlesticks, crescent and upward arrow",
    scene: "/assets/img/scene-fx.svg", sceneAlt: "A ruled research chart with a single trend line on navy",
    summary: "Internal financial-markets research. It offers no services to the public and accepts no client money.",
    stage: "Restricted: not public-facing", publicFacing: false,
  },
];

// Simple line pictograms used where an original logo is not yet available (not logos).
export const ICONS = {
  agribusiness: '<path d="M12 21v-8"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6z"/><path d="M3 21h18"/>',
  infrastructure: '<path d="M4 21V9l4-2v14"/><path d="M8 21V5l4-2v18"/><path d="M12 21V7l4 2v12"/><path d="M16 21v-9l4 2v7"/><path d="M2 21h20"/>',
  technology: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  capital: '<path d="M3 20h18"/><path d="M6 20l6-11 6 11"/><circle cx="12" cy="6" r="2.5"/>',
  "fx-trading": '<path d="M3 20h18"/><path d="M4 16l5-5 4 3 7-8"/><path d="M15 6h5v5"/>',
  holdings: '<path d="M3 20h18"/><path d="M5 20l7-14 7 14"/><path d="M9 14h6"/>',
};

// ---------------------------------------------------------------------------------------------
// Technology product catalogue. Status vocabulary (shown on every product):
//  live      Live: publicly reachable and checked on 10 Dec 2026.
//  pilot     Early access: priced and delivered on request; scope agreed per client.
//  dev       In development: working code exists; not generally available.
//  internal  Internal: used inside the group only.
//  planned   Planned: product concept; no release date. Not available to buy.
//  restricted Restricted: not offered; subject to an unresolved regulatory question.
// ---------------------------------------------------------------------------------------------
export const STATUS = {
  live: { label: "Live", cls: "live", text: "Publicly available and checked on 10 December 2026." },
  pilot: { label: "Early access", cls: "pilot", text: "Priced and delivered on request. Scope, service levels and data handling are agreed in writing with each client." },
  dev: { label: "In development", cls: "dev", text: "Working software exists but is not generally available. Demonstrations by appointment only." },
  internal: { label: "Internal", cls: "internal", text: "Used inside the Lunanele group only. Not offered to outside customers." },
  planned: { label: "Planned", cls: "planned", text: "A product concept in the group's roadmap. It is not available and has no committed release date." },
  restricted: { label: "Restricted", cls: "restricted", text: "Not offered. Subject to an unresolved regulatory question." },
};

const T = "https://tech.lunaneleholdings.com";
export const PRODUCTS = [
  {
    id: "lunacore", name: "LunaCore", category: "Business operations", status: "pilot",
    summary: "An AI-assisted operations workspace for running a business: finance, governance, people, customers and reporting in one place.",
    problem: "Small and growing South African organisations keep their records across spreadsheets, inboxes and paper. Decisions, approvals and compliance deadlines get lost.",
    features: ["Company records, registers and compliance diary", "Customers, quotes and invoices", "Approvals queue: AI agents prepare drafts; people approve before anything is sent, paid or published", "Signed audit trail of every proposal and decision", "Daily brief of decisions, deadlines and enquiries"],
    customers: ["Small and medium businesses", "Holding companies with several entities", "Professional practices"],
    link: `${T}/products/lunacore`, linkLabel: "Product page and pricing",
    privacy: "Customer contact details are not sent to AI models; agents work from totals and summaries. Data handling is set out in the client agreement.",
    illo: "core",
  },
  {
    id: "luna-cybersecurity", name: "Luna Cybersecurity System", category: "Cybersecurity", status: "live",
    summary: "See your organisation the way attackers see it from the outside, and fix what matters first.",
    problem: "Many attacks start with things anyone can see: email that can be forged in your name, a website missing basic protections, or a forgotten subdomain.",
    features: ["Free external check of a domain's email and website protections", "Plain-language report with prioritised fixes", "Customer dashboard for monitored domains", "Paid monitoring tiers on the pricing page"],
    customers: ["Small and medium businesses", "Professional practices", "Schools, clinics and non-profits"],
    link: "/security", linkLabel: "Run the free check",
    privacy: "The free check reads only public DNS and website information for the domain you enter. See the Luna Cybersecurity privacy notice at /privacy.",
    illo: "shield",
  },
  {
    id: "lcis", name: "LCIS: Luna deep-scan assessments", category: "Cybersecurity", status: "dev",
    summary: "The deep-scan engine behind Luna Cybersecurity: verified, in-depth security testing of an organisation's own systems.",
    problem: "An outside view is a start. Some risks only show up when a qualified team tests systems directly, with the owner's permission.",
    features: ["Runs only on systems the client owns or controls", "Written authorisation and an agreed scope before any active test", "Signed results delivered to the client's Luna dashboard", "Critical and high findings raise alerts"],
    customers: ["Organisations that have completed the free external check", "Clients needing evidence for audits or insurers"],
    link: null,
    privacy: "No active assessment is run without signed authorisation from the system owner and an agreed scope. Out-of-scope systems are never tested.",
    authorisation: true, illo: "radar",
  },
  {
    id: "security-intelligence-centre", name: "Lunanele Security Intelligence Centre", category: "Cybersecurity", status: "pilot",
    summary: "An outsourced security monitoring service: alerts are watched, investigated and escalated for you.",
    problem: "Most small organisations cannot staff a security team around the clock, so warning signs go unread.",
    features: ["Monitoring of agreed systems and alerts", "Investigation and escalation of incidents", "Monthly reporting"],
    customers: ["Organisations without an in-house security team"],
    link: `${T}/products/security-intelligence-centre`, linkLabel: "Product page",
    privacy: "Monitoring covers only the systems named in the client agreement.", illo: "eye",
  },
  {
    id: "device-management", name: "Device Management System", category: "IT operations", status: "pilot",
    summary: "Track, secure and manage company laptops, phones and tablets from one dashboard.",
    problem: "Lost or unmanaged devices are a common route to data loss and a POPIA risk.",
    features: ["Device inventory", "Remote lock and wipe", "App and update control"],
    customers: ["Organisations with staff devices to manage"],
    link: `${T}/products/device-management`, linkLabel: "Product page",
    privacy: "Device data is processed only for the client's device management purposes.", illo: "devices",
  },
  {
    id: "tender-intelligence", name: "Tender Intelligence (AI Tender Procurement Engine)", category: "Procurement", status: "live",
    summary: "Reads new public tenders each morning and shows which fit your business, whether you qualify, and what you still need before the closing date.",
    problem: "Public tenders are free to read, but working out which ones fit and what documents are missing takes hours.",
    features: ["Daily scan of official National Treasury eTenders open data", "Matching to your sectors and province", "Checklist of usual bid documents", "Closing-date tracking"],
    customers: ["Suppliers and contractors bidding for public work", "Group companies (internal use)"],
    link: `${T}/products/tender-engine`, linkLabel: "Product page",
    privacy: "Tender notices are public data. Your business profile is used only to match tenders for you.", illo: "doc",
  },
  {
    id: "ai-procurement-engine", name: "AI Procurement Engine", category: "Procurement", status: "dev",
    summary: "Buy-side procurement automation: requisitions, supplier sourcing and purchase approvals.",
    problem: "Manual purchasing slows projects and makes it hard to show fair, documented supplier selection.",
    features: ["Requisition and approval workflow (in development)", "Supplier sourcing support", "Integration with LunaCore approvals"],
    customers: ["Group companies first; external release not yet scheduled"],
    link: null, privacy: "Supplier data will be handled under the group's POPIA controls.", illo: "flow",
  },
  {
    id: "flocksphere-360", name: "FlockSphere 360", category: "Agricultural technology", status: "pilot",
    summary: "Flock management for poultry and livestock farmers: health, feed, mortality, production and sales records on phone or computer.",
    problem: "Paper records make it hard to spot disease early, control feed costs and prove production to buyers.",
    features: ["Health, feed and mortality records", "Production and sales tracking", "Works on phone or computer"],
    customers: ["Poultry and livestock farmers", "Emerging and smallholder farmers"],
    link: `${T}/products/flocksphere-360`, linkLabel: "Product page",
    privacy: "Farm records belong to the farmer and are used only to provide the service.", illo: "leaf",
  },
  {
    id: "lunageo", name: "LunaGeo", category: "Geospatial", status: "internal",
    summary: "Geospatial and route reasoning: distances, radius search, site maps and shortest paths across sites and routes.",
    problem: "Logistics, site selection and tender matching all depend on where things are and how far apart they are.",
    features: ["Distance and radius search", "GeoJSON site features", "Shortest-path routing between sites"],
    customers: ["Group companies (internal)"], link: null,
    privacy: "Processes location data of sites and routes, not of private individuals.", illo: "map",
  },
  {
    id: "lunamail", name: "LunaMail", category: "Communications", status: "internal",
    summary: "The group's internal correspondence and records system, with separate stores for governance, finance, privacy and audit records.",
    problem: "Group correspondence must be filed, retained and retrievable for governance, audit and POPIA purposes.",
    features: ["Correspondence filing by company and function", "Evidence storage", "Audit records"],
    customers: ["Group companies (internal)"], link: null,
    privacy: "Internal system. Not offered externally. Access is restricted to authorised staff.", illo: "mail",
  },
  { id: "lunamedia", name: "LunaMedia", category: "Communications", status: "planned",
    summary: "Planned content preparation and publishing workflow for group communications.",
    problem: "Announcements and articles need drafting, approval and scheduled publication with a clear record of who approved what.",
    features: ["Drafting support", "Editorial approval before publication (people approve, never AI alone)", "Scheduling"],
    customers: ["Group communications (internal first)"], link: null, privacy: "No personal data processing defined yet.", illo: "media" },
  { id: "lunaerm", name: "LunaERM", category: "Governance, risk and compliance", status: "planned",
    summary: "Planned enterprise risk management: risk registers, controls and board reporting.", problem: "Boards need a current view of the risks they own and the controls that address them.",
    features: ["Risk register", "Control mapping", "Board risk reports"], customers: ["Boards and risk committees"], link: null, privacy: "To be defined before release.", illo: "grid" },
  { id: "lunaiso", name: "LunaISO", category: "Governance, risk and compliance", status: "planned",
    summary: "Planned management-system support for ISO-style standards: documents, audits and corrective actions.", problem: "Keeping a management system audit-ready is mostly document control and follow-up.",
    features: ["Document control", "Internal audit planning", "Corrective action tracking"], customers: ["Organisations working towards certification"], link: null, privacy: "To be defined before release.", illo: "check" },
  { id: "lunacomply", name: "LunaComply", category: "Governance, risk and compliance", status: "planned",
    summary: "Planned compliance calendar and obligations register for South African companies.", problem: "Statutory deadlines (CIPC, SARS, POPIA, B-BBEE) are easy to miss across several entities.",
    features: ["Obligations register", "Deadline reminders", "Evidence of compliance"], customers: ["Companies and groups of companies"], link: null, privacy: "To be defined before release.", illo: "cal" },
  { id: "lunapentest", name: "LunaPentest", category: "Cybersecurity", status: "planned",
    summary: "Planned managed penetration-testing service, built on the LCIS engine.", problem: "Organisations need periodic, independent proof that their defences work.",
    features: ["Scoped, authorised testing only", "Findings report with remediation guidance", "Retest of fixed issues"], customers: ["Organisations with audit or insurer requirements"], link: null,
    privacy: "No testing without signed authorisation and agreed scope.", authorisation: true, illo: "radar" },
  { id: "lunaforge", name: "LunaForge", category: "Platform", status: "planned",
    summary: "Planned product. A public product brief is in preparation.", problem: "Product brief in preparation.",
    features: ["Details will be published with the product brief"], customers: ["To be confirmed"], link: null, privacy: "To be defined before release.", illo: "grid" },
  { id: "leip", name: "LEIP", category: "Platform", status: "planned",
    summary: "Planned product. A public product brief is in preparation.", problem: "Product brief in preparation.",
    features: ["Details will be published with the product brief"], customers: ["To be confirmed"], link: null, privacy: "To be defined before release.", illo: "grid" },
  { id: "lrie", name: "LRIE", category: "Platform", status: "planned",
    summary: "Planned product. A public product brief is in preparation.", problem: "Product brief in preparation.",
    features: ["Details will be published with the product brief"], customers: ["To be confirmed"], link: null, privacy: "To be defined before release.", illo: "grid" },
  { id: "construction-ai", name: "Construction AI", category: "Industry AI", status: "planned",
    summary: "Planned AI support for construction projects: quantities, progress reporting and site documentation.", problem: "Construction projects lose time and money to late reporting and incomplete records.",
    features: ["Progress reporting support", "Document and drawing register", "Cost-to-date tracking"], customers: ["Contractors", "Lunanele Infrastructure (first user)"], link: null, privacy: "To be defined before release.", illo: "build" },
  { id: "cfo-ai", name: "CFO AI", category: "Industry AI", status: "planned",
    summary: "Planned finance assistant: cash-flow views, management accounts commentary and budget tracking.", problem: "Owners of small businesses often have no finance lead to explain the numbers.",
    features: ["Cash-flow overview", "Budget versus actual", "Plain-language commentary for review by a person"], customers: ["Small and medium businesses"], link: null,
    privacy: "To be defined before release. Not financial or tax advice.", illo: "chart" },
  { id: "integrated-operations-centre", name: "Integrated Operations Centre", category: "Operations", status: "planned",
    summary: "Planned single operations view across group companies: alerts, service status, incidents and key tasks.", problem: "A diversified group needs one place to see what is running, what has failed and who is responding.",
    features: ["Service status and alerts", "Incident log", "Cross-company task view"], customers: ["Group companies (internal first)"], link: null, privacy: "To be defined before release.", illo: "eye" },
  { id: "livestock-intelligence", name: "Livestock Intelligence", category: "Agricultural technology", status: "planned",
    summary: "Planned analytics on livestock records to flag health, feed and productivity issues early.", problem: "Losses from disease and feed waste are often visible in records before they are visible in the herd.",
    features: ["Early-warning indicators", "Herd and flock performance trends", "Builds on FlockSphere 360 records"], customers: ["Livestock and poultry farmers"], link: null, privacy: "To be defined before release.", illo: "leaf" },
  { id: "rf-sensing-intelligence", name: "RF Sensing Intelligence", category: "Research", status: "planned",
    summary: "Planned research into radio-frequency sensing for site and asset monitoring.", problem: "Remote sites need low-cost ways to detect activity and equipment faults.",
    features: ["Research stage only"], customers: ["To be confirmed"], link: null,
    privacy: "Any future use will be designed to comply with POPIA and the Electronic Communications Act.", illo: "radar" },
  { id: "ip-platform", name: "Intellectual property platform (working name under review)", category: "Intellectual property", status: "restricted",
    summary: "A planned platform for registering, valuing and licensing intellectual property, previously referred to as IPBank Africa.",
    problem: "African creators and companies find it hard to record, value and license their intellectual property.",
    features: ["Not offered. No accounts, deposits or transactions are accepted."], customers: ["Not open"], link: null,
    privacy: "No personal information is collected for this platform.",
    restrictedNote: "The use of the word “bank” in this platform's name is subject to an unresolved application to the Prudential Authority. The platform is not a bank, is not licensed or approved as a financial institution, does not take deposits and must not be described as a bank.",
    illo: "doc" },
];

// ---------------------------------------------------------------------------------------------
// Official regulatory sources (links checked during the build — see docs/DEPLOYMENT_REPORT.md).
// ---------------------------------------------------------------------------------------------
export const REGULATION = [
  { area: "Companies Act 71 of 2008", body: "Department of Trade, Industry and Competition", url: "https://www.gov.za/documents/companies-act", applies: "Incorporation, directors' duties, records, annual returns" },
  { area: "Companies Regulations, 2011", body: "CIPC", url: "https://www.cipc.co.za/", applies: "Prescribed forms, record keeping and filing" },
  { area: "CIPC requirements and annual returns", body: "Companies and Intellectual Property Commission", url: "https://www.cipc.co.za/", applies: "Annual returns, director and company changes" },
  { area: "Beneficial ownership", body: "CIPC", url: "https://www.cipc.co.za/", applies: "Filing of beneficial ownership information" },
  { area: "Corporate governance: King Code", body: "Institute of Directors in South Africa", url: "https://www.iodsa.co.za/", applies: "Voluntary governance principles, applied proportionately" },
  { area: "Protection of Personal Information Act 4 of 2013 (POPIA)", body: "Information Regulator", url: "https://inforegulator.org.za/", applies: "Lawful processing of personal information" },
  { area: "Promotion of Access to Information Act 2 of 2000 (PAIA)", body: "Information Regulator", url: "https://inforegulator.org.za/", applies: "Requests for access to records" },
  { area: "Labour Relations, Basic Conditions of Employment and Employment Equity Acts", body: "Department of Employment and Labour", url: "https://www.labour.gov.za/", applies: "Employment, fair labour practice and equity" },
  { area: "Occupational Health and Safety Act 85 of 1993", body: "Department of Employment and Labour", url: "https://www.labour.gov.za/", applies: "Workplace and construction-site safety" },
  { area: "Tax Administration Act 28 of 2011", body: "South African Revenue Service", url: "https://www.sars.gov.za/", applies: "Tax registration, returns and compliance" },
  { area: "Broad-Based Black Economic Empowerment Act 53 of 2003", body: "B-BBEE Commission", url: "https://www.bbbeecommission.co.za/", applies: "B-BBEE status and verification" },
  { area: "Financial-sector legislation (FAIS, Financial Sector Regulation Act, Banks Act)", body: "FSCA and Prudential Authority", url: "https://www.fsca.co.za/", applies: "Why Lunanele Capital and FX Trading offer no public financial services" },
  { area: "Cybercrimes Act 19 of 2020", body: "Department of Justice and Constitutional Development", url: "https://www.justice.gov.za/", applies: "Cybercrime offences and reporting duties" },
  { area: "Electronic Communications and Transactions Act 25 of 2002", body: "Department of Communications and Digital Technologies", url: "https://www.gov.za/documents/electronic-communications-and-transactions-act", applies: "Online transactions, website disclosures (section 43)" },
];

// ---------------------------------------------------------------------------------------------
// Document registry (lunanele-holdings-db.documents + this website's own notices).
// Only documents approved for publication are downloadable. Confidential documents (MOI,
// ownership records, trust deed, internal agreements) are never listed with content.
// ---------------------------------------------------------------------------------------------
export const DOCUMENTS = [
  { name: "Website Privacy Notice", cls: "Public", version: "1.0", status: "Published on website", published: "2026-12-10", review: "2027-06-10", dept: "Information Officer", href: "/privacy-centre/" },
  { name: "Website Terms of Use", cls: "Public", version: "1.0", status: "Published on website", published: "2026-12-10", review: "2027-06-10", dept: "Executive office", href: "/website-terms/" },
  { name: "Candidate Privacy Notice", cls: "Public", version: "1.0", status: "Published on website", published: "2026-12-10", review: "2027-06-10", dept: "Information Officer", href: "/careers/#candidate-privacy" },
  { name: "Fraud and Impersonation Notice", cls: "Public", version: "1.0", status: "Published on website", published: "2026-12-10", review: "2027-06-10", dept: "Executive office", href: "/fraud-awareness/" },
  { name: "PAIA Manual: Lunanele Holdings (Pty) Ltd", cls: "Public once approved", version: "Draft", status: "In preparation: not yet approved", published: "—", review: "—", dept: "Information Officer", href: null },
  { name: "PAIA Manual: Lunanele subsidiaries", cls: "Public once approved", version: "Draft", status: "In preparation: not yet approved", published: "—", review: "—", dept: "Information Officer", href: null },
  { name: "Whistleblowing Policy", cls: "Public once approved", version: "—", status: "To be drafted", published: "—", review: "—", dept: "Executive office", href: null },
  { name: "Group Policy Manual", cls: "Internal", version: "—", status: "Internal: not published", published: "—", review: "—", dept: "Executive office", href: null },
  { name: "Memorandum of Incorporation", cls: "Confidential", version: "Draft", status: "Not published", published: "—", review: "—", dept: "Company secretariat", href: null },
];

export const ANNOUNCEMENTS = [
  { date: "2026-12-10", type: "Corporate announcement", title: "Lunanele Holdings opens its institutional website", body: "lunaneleholdings.com now brings the holding company and its five subsidiaries together in one place, with governance, compliance, privacy, procurement, careers and reporting information and a single verified contact channel.", href: "/announcements/#website" },
  { date: "2026-11-27", type: "Subsidiary update", title: "Agribusiness, Infrastructure and Capital pages published", body: "Each subsidiary now has its own page describing what it does, who it works with and how to start a conversation.", href: "/subsidiaries/" },
  { date: "2026-11-26", type: "Product announcement", title: "Free external security check from Luna Cybersecurity", body: "Organisations can check how their email and website protections look from the outside, free of charge, at lunaneleholdings.com/security.", href: "/products/luna-cybersecurity/" },
];

// Subdomain plan. `live` reflects what resolved on 10 Dec 2026.
export const SUBDOMAINS = [
  ["www", "/", "Main website", "live"], ["tech", null, "Lunanele Technology products (existing gateway)", "live"],
  ["office", "/leadership/", "Executive office"], ["relations", "/contact/", "Corporate relations"], ["contact", "/contact/", "Contact centre"],
  ["communications", "/communications/", "Corporate communications"], ["media", "/media/", "News and media"], ["partnerships", "/partnerships/", "Partnerships"],
  ["stakeholders", "/stakeholders/", "Stakeholder engagement"], ["careers", "/careers/", "Recruitment"], ["governance", "/governance/", "Corporate governance"],
  ["compliance", "/compliance/", "Regulatory compliance"], ["privacy", "/privacy-centre/", "Information protection"], ["report", "/report/", "Confidential reporting"],
  ["procurement", "/procurement/", "Supplier and procurement centre"], ["support", "/support/", "Customer support"], ["products", "/products/", "Product catalogue"],
  ["status", "/status/", "System availability"], ["agriculture", "/agriculture/", "Lunanele Agribusiness"], ["infrastructure", "/infrastructure/", "Lunanele Infrastructure"],
  ["technology", "/technology/", "Lunanele Innovation Technology"], ["capital", "/capital/", "Lunanele Capital"], ["fx", "/fx-trading/", "Lunanele FX Trading"],
  ["mail", null, "Restricted: group mail system", "restricted"], ["identity", "/admin", "Restricted: staff sign-in", "restricted"], ["audit", "/admin", "Restricted: audit records", "restricted"],
];
