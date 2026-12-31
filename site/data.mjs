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
  ga4: "", // Google Analytics switched off 24 Dec 2026: no Google services for group business.
  updated: "2026-12-11",
  shareImage: "/assets/share/lunanele-holdings.png", // 1200 x 630 link-preview card (made from logo.jpg)
  founder: { name: "Wesley Welile Limekaya", role: "Founder and Executive Chairperson, Lunanele Holdings (Pty) Ltd" },
};

// Official social media profiles. Facebook, LinkedIn and TikTok are the pages connected to the
// group's Buffer account (channel links read 30 Dec 2026). Instagram: Wesley confirmed on 31 Dec 2026
// that both @lunaneleholdingspty and @lunaneleholdings are his. The site links @lunaneleholdingspty
// only; link @lunaneleholdings only if he asks for it.
export const SOCIAL = [
  { network: "Facebook", label: "Lunanele Holdings Pty Ltd", url: "https://www.facebook.com/780877048449505" },
  { network: "LinkedIn", label: "Lunanele Holdings (Pty) Ltd", url: "https://www.linkedin.com/company/145307943" },
  { network: "TikTok", label: "@lunanele_holdings", url: "https://www.tiktok.com/@lunanele_holdings" },
  { network: "Instagram", label: "@lunaneleholdingspty", url: "https://www.instagram.com/lunaneleholdingspty/" },
];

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
  { local: "technology", dept: "Technology", purpose: "Lunanele Technology", page: "/technology/", verified: true },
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
  ["bank|financial institution|funding", "finance"],
  ["verification or audit", "governance"],
  ["demonstration|quote|product", "sales"],
];
export const SOURCE_ROUTES = {
  agriculture: "agribusiness", infrastructure: "infrastructure", technology: "technology", capital: "capital",
  product: "sales", products: "sales", support: "support", careers: "careers", traineeships: "careers",
  procurement: "procurement", media: "media", partnerships: "partnerships", stakeholders: "relations",
  investors: "relations", fraud: "fraud",
};
export const DEFAULT_ROUTE = "enquiries";

// "Which company is this for?" on the enquiry forms. A chosen company decides where a general
// enquiry goes (partnership, product, government, funding or something else). Specific topics
// (fraud, privacy, security, careers, suppliers, tenders, billing, support, complaints, media)
// still go to their own department. FX Trading is not public-facing, so it is not offered.
export const COMPANY_CHOICES = [
  ["", "Not sure, or the whole group"],
  ["agribusiness", "Lunanele Agribusiness"],
  ["infrastructure", "Lunanele Infrastructure"],
  ["technology", "Lunanele Technology"],
  ["capital", "Lunanele Capital"],
];
export const COMPANY_ROUTES = { agribusiness: "agribusiness", infrastructure: "infrastructure", technology: "technology", capital: "capital" };
// Departments a chosen company may replace (general enquiries only).
export const GENERAL_ROUTES = ["partnerships", "government", "finance", "sales", "governance", "relations", "enquiries"];
export const email = (local) => `${local}@lunaneleholdings.com`;
export const PRIMARY_EMAIL = email("relations");

// ---------------------------------------------------------------------------------------------
// Group structure (lunanele-holdings-db.entities). Subsidiary registration numbers are recorded
// as "N/A" and status "to_confirm": the site says so and never invents a number.
// Logos: original artwork supplied 11 Dec 2026 for Agribusiness, Infrastructure, Capital and
// FX Trading. `logo` is the emblem (small sizes), `logoFull` the full lockup (512 × 512).
// Lunanele Technology's `logo` stays null until its original file is added under /brand/subsidiaries/.
// ---------------------------------------------------------------------------------------------
export const SUBSIDIARIES = [
  {
    id: "agribusiness", path: "/agriculture/", name: "Lunanele Agribusiness", short: "Agribusiness",
    sector: "Agriculture and food value chain", logo: "/brand/subsidiaries/agribusiness-mark.jpg", logoFull: "/brand/subsidiaries/agribusiness.jpg", share: "/assets/share/agribusiness.png", logoBrief: "Three-leaf seedling above agricultural field rows",
    glass: { motif: "leaf", tint: "agri", alt: "Moving frosted-glass panel with a gold seedling outline on drifting green and gold light" },
    summary: "Crop and livestock production, procurement, storage, cold chain, agro-processing and wholesale distribution, from the North West to South African tables.",
    stage: "Establishing operations", publicFacing: true,
  },
  {
    id: "infrastructure", path: "/infrastructure/", name: "Lunanele Infrastructure", short: "Infrastructure",
    sector: "Civil, energy and industrial infrastructure", logo: "/brand/subsidiaries/infrastructure-mark.jpg", logoFull: "/brand/subsidiaries/infrastructure.jpg", share: "/assets/share/infrastructure.png", logoBrief: "Four towers with a curved foundation",
    glass: { motif: "solar", tint: "infra", alt: "Moving frosted-glass panel with a gold solar panel and sun outline on drifting amber and blue light" },
    summary: "Civil works, construction, renewable energy, water infrastructure, warehousing and cold storage, with project feasibility and development.",
    stage: "Establishing operations", publicFacing: true,
  },
  {
    id: "technology", path: "/technology/", name: "Lunanele Technology", short: "Technology", cipc: "2026/179103/07",
    sector: "Software and cybersecurity", logo: null, logoBrief: "Shield, crescent and arrow with the slogan “Guardians of Wealth”",
    glass: { motif: "shield", tint: "tech", alt: "Moving frosted-glass panel with a gold shield outline on drifting cyan and violet light" },
    summary: "The group's software and cybersecurity company, building products for South African organisations.",
    stage: "Trading: early commercial release", publicFacing: true,
  },
  {
    id: "capital", path: "/capital/", name: "Lunanele Capital", short: "Capital",
    sector: "Group capital", logo: "/brand/subsidiaries/capital-mark.jpg", logoFull: "/brand/subsidiaries/capital.jpg", share: "/assets/share/capital.png", logoBrief: "Rising sun behind a mountain peak",
    glass: { motif: "chart", tint: "capital", alt: "Moving frosted-glass panel with a gold rising-line outline on drifting gold and deep blue light" },
    summary: "Looks after the Lunanele group's own capital. It offers no financial services to the public.",
    stage: "Internal group mandate", publicFacing: true,
  },
  {
    id: "fx-trading", path: "/fx-trading/", name: "Lunanele FX Trading", short: "FX Trading",
    sector: "Financial markets", logo: "/brand/subsidiaries/fx-trading-mark.jpg", logoFull: "/brand/subsidiaries/fx-trading.jpg", share: "/assets/share/fx-trading.png", logoBrief: "Trading candlesticks, crescent and upward arrow",
    glass: { motif: "candles", tint: "fx", alt: "Moving frosted-glass panel with gold chart candles on drifting indigo and green light" },
    summary: "Offers no services to the public and accepts no client money.",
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
// Technology product catalogue: finished products that customers can use today, and nothing else.
// Products still in development, early access, internal tools and planned work are not listed on
// the public website. Add a product here only once it is finished and publicly available.
// ---------------------------------------------------------------------------------------------
export const STATUS = {
  live: { label: "Available now", cls: "live", text: "Available to customers today." },
};

// Luna Cybersecurity plans and prices, copied from lunanele-products-db (plans table, status "live",
// billed by Lunanele Technology) on 24 Dec 2026. Keep in step with the plans table: the Luna app bills
// from there, and this page must never show a different price. Prices in rand.
export const LUNA_PLANS = [
  { name: "Free", price: "R0", per: "forever", domains: "1 domain", text: "The daily external security check for one domain, with an alert on your dashboard when something gets worse.", cta: ["Start free", "/app/signup"] },
  { name: "Essential", price: "R499", per: "a month", domains: "Up to 3 domains", text: "The daily check, attack-surface discovery, a compliance dashboard (POPIA, ISO 27001, NIST), dashboard alerts and a periodic report.", cta: ["Get started", "/app/signup"] },
  { name: "Professional", price: "R1,499", per: "a month", domains: "Up to 10 domains", text: "Everything in Essential, plus vulnerability management, lookalike and phishing domains, subdomain takeover, malware reputation and breach history, alerts ranked by severity, a monthly PDF report and one free website deep scan per domain a year.", cta: ["Get started", "/app/signup"] },
  { name: "Business", price: "R4,999", per: "a month", domains: "Up to 25 domains and assets", text: "Everything in Professional, plus a monthly management report for executives and the board, and a quarterly review call with a Lunanele analyst.", cta: ["Get started", "/app/signup"] },
  { name: "Enterprise", price: "On quote", per: "", domains: "Unlimited domains", text: "For larger organisations: unlimited domains, custom controls and a support agreement.", cta: ["Ask for a quote", "#contact"] },
];
export const LUNA_ONCE_OFF = [
  ["Website deep scan", "R2,490 per domain", "A scan of a domain you have verified for known vulnerabilities, exposed files and admin panels, and missing security settings. A Lunanele analyst checks every result before you receive the graded report and step-by-step fixes."],
  ["Code and container scan", "R2,990 per repository or image", "Vulnerable dependencies, leaked passwords and keys, and Dockerfile or cloud configuration mistakes. A Lunanele analyst checks every result before you receive the report."],
  ["Fix-it support", "R650 an hour", "Lunanele staff help you fix what your scans find, billed in 30-minute blocks."],
];

export const PRODUCTS = [
  {
    id: "luna-cybersecurity", name: "Luna Cybersecurity System", category: "Cybersecurity", status: "live",
    summary: "See your organisation the way attackers see it from the outside, and fix what matters first.",
    problem: "Many attacks start with things anyone can see: email that can be forged in your name, a website missing basic protections, or a forgotten subdomain.",
    features: ["Free external check of a domain's email and website protections", "Plain-language report with prioritised fixes", "Customer dashboard for monitored domains"],
    customers: ["Small and medium businesses", "Professional practices", "Schools, clinics and non-profits"],
    link: "/security", linkLabel: "Run the free check",
    privacy: "The free check reads only public DNS and website information for the domain you enter. See the Luna Cybersecurity privacy notice at /privacy.",
    illo: "shield",
  },
];

// Software Lunanele Technology has built that is NOT for sale yet, shown on /products/ in its own
// clearly labelled section ("Built for the group") with no prices, sign-up or demo buttons.
// Checked against each repository on 30 Dec 2026: LunaCore (lunanele-ai), LunaTax
// (lunatax-intelligence), LCIS (lcis-luna, development stage). Move one to PRODUCTS only once it is
// finished and offered to customers.
export const GROUP_SYSTEMS = [
  { id: "lunacore", name: "LunaCore Enterprise", category: "Operations system", status: "Used inside the Lunanele group. Not offered to customers yet.",
    summary: "The group's own operations system: one command centre for the holding company and each subsidiary, with customer records, quotes and invoices, financial records and a tamper-evident audit trail. Its AI assistants prepare drafts, and a person approves every email, payment or document before anything happens." },
  { id: "lunatax", name: "LunaTax Intelligence", category: "Tax and compliance", status: "Used inside the Lunanele group. Not offered to customers yet.",
    summary: "The group's tax and compliance workspace: it imports a company's trial balance, maps each account, and prepares draft VAT201 returns and provisional-tax estimates for review. Each company's records sit in a separate vault, and the person who prepares a figure cannot approve it." },
  { id: "lcis", name: "LCIS deep-scan engine", category: "Cybersecurity", status: "In development.",
    summary: "The engine behind Luna Cybersecurity's deep scans. With a customer's permission, it scans their own domain and sends signed results to their Luna dashboard. Website deep scans are already sold through Luna Cybersecurity, with a Lunanele analyst checking every result." },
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
// Only documents approved and published are listed. Drafts, internal and confidential documents
// are not listed on the public website.
// ---------------------------------------------------------------------------------------------
export const DOCUMENTS = [
  { name: "Website Privacy Notice", cls: "Public", version: "1.0", status: "Published on website", published: "2026-12-10", review: "2027-06-10", dept: "Information Officer", href: "/privacy-centre/" },
  { name: "Website Terms of Use", cls: "Public", version: "1.0", status: "Published on website", published: "2026-12-10", review: "2027-06-10", dept: "Executive office", href: "/website-terms/" },
  { name: "Candidate Privacy Notice", cls: "Public", version: "1.0", status: "Published on website", published: "2026-12-10", review: "2027-06-10", dept: "Information Officer", href: "/careers/#candidate-privacy" },
  { name: "Fraud and Impersonation Notice", cls: "Public", version: "1.0", status: "Published on website", published: "2026-12-10", review: "2027-06-10", dept: "Executive office", href: "/fraud-awareness/" },
];

// "What we're working on" (homepage). Dated, checked progress only: each line comes from this
// website's own change history or announcements. No forecasts, customers, figures or outside
// parties unless the founder approves them. Newest first. Drafted 30 Dec 2026 for his approval.
export const PROGRESS = [
  { date: "2026-12", now: true, text: "Lunanele Agribusiness and Lunanele Infrastructure are building their first partnerships and projects." },
  { date: "2026-12-30", text: "This website gained a new design, large link previews and enquiries that go straight to the right company." },
  { date: "2026-12-30", text: "Our official Facebook, LinkedIn, TikTok and Instagram profiles were listed here, so visitors can tell them apart from look-alikes.", href: "/fraud-awareness/" },
  { date: "2026-12-24", text: "Lunanele Technology published Luna Cybersecurity's plans and prices, from a free plan for one domain upwards.", href: "/products/luna-cybersecurity/" },
  { date: "2026-12-10", text: "The group's institutional website opened, with governance, compliance, privacy, procurement, careers and reporting pages.", href: "/governance/" },
  { date: "2026-11-27", text: "Agribusiness, Infrastructure and Capital each got their own page describing what they do.", href: "/subsidiaries/" },
  { date: "2026-11-26", text: "Luna Cybersecurity's free external security check launched, with customer accounts to follow each domain.", href: "/security" },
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
  ["status", "/support/", "Customer support"], ["agriculture", "/agriculture/", "Lunanele Agribusiness"], ["infrastructure", "/infrastructure/", "Lunanele Infrastructure"],
  ["technology", "/technology/", "Lunanele Technology"], ["capital", "/capital/", "Lunanele Capital"], ["fx", "/fx-trading/", "Lunanele FX Trading"],
  ["mail", null, "Restricted: group mail system", "restricted"], ["identity", "/admin", "Restricted: staff sign-in", "restricted"], ["audit", "/admin", "Restricted: audit records", "restricted"],
];
