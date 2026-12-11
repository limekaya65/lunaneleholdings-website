import { SITE, REGULATION, DOCUMENTS, PRIMARY_EMAIL } from "./data.mjs";
import { esc } from "./layout.mjs";
import { hero, band, cards, list, note, table, emailLine, fmtDate } from "./parts.mjs";

const IR = '<a href="https://inforegulator.org.za/">Information Regulator</a>';

export default [
  {
    path: "/governance/", title: "Corporate Governance", trail: [["Governance", "/governance/"]],
    description: "How Lunanele Holdings is governed: board oversight, group policies, delegations of authority, records and audit trails, and the King Code applied proportionately.",
    body: () => `${hero({ eyebrow: "Corporate governance", title: "Clear ownership. Recorded decisions. Accountable people.", lead: "Good governance comes before growth. These are the structures the group has in place and the ones it is still building, stated plainly." })}
${band(`<div class="tablewrap"><table><thead><tr><th>Element</th><th>What it means at Lunanele</th><th>Status</th></tr></thead><tbody>
<tr><td>Board of the holding company</td><td>The director of Lunanele Holdings is accountable for strategy, policy and oversight of the subsidiaries.</td><td><span class="tag live">In place</span></td></tr>
<tr><td>Statutory records</td><td>Company registers kept as the Companies Act requires and filed with CIPC where required.</td><td><span class="tag live">In place</span></td></tr>
<tr><td>Group policies</td><td>Including: no external borrowing; FX Trading not public-facing; ring-fencing of special-purpose vehicles; documented intercompany billing.</td><td><span class="tag live">Recorded</span></td></tr>
<tr><td>Audit trail</td><td>Every change to group governance records is written to an audit log.</td><td><span class="tag live">In place</span></td></tr>
<tr><td>Delegation of Authority</td><td>Written limits on who may approve what, and up to what value.</td><td><span class="tag dev">Being drafted</span></td></tr>
<tr><td>Board committees</td><td>Committee charters (for example audit and risk) drafted for adoption as the board grows.</td><td><span class="tag dev">Drafted, not yet adopted</span></td></tr>
<tr><td>Memorandum of Incorporation update</td><td>An updated MOI with group governance protections.</td><td><span class="tag dev">Draft</span></td></tr>
<tr><td>Subsidiary boards</td><td>Appointments as each subsidiary's registration is confirmed.</td><td><span class="tag planned">Planned</span></td></tr>
</tbody></table></div>`, { eyebrow: "Governance framework", title: "What is in place and what is in progress" })}
${band(`<div class="prose"><p>The group applies the principles of the King Code on Corporate Governance proportionately to a young, privately owned group: ethical leadership, accountability, transparency, and controls that match the size and risk of each activity. The group does not claim formal compliance with any governance code or standard. <a href="https://www.iodsa.co.za/">Institute of Directors in South Africa</a></p>
<h3>Use of AI in governance</h3><p>AI tools in LunaCore may prepare drafts (emails, documents, announcements and reports). People approve them. Nothing is sent, paid, signed or published by AI alone, and every proposal and approval is recorded.</p></div>`, { alt: true, eyebrow: "Principles", title: "Governance principles" })}
${band(cards([
  { title: "Regulatory compliance", text: "The South African laws that apply to the group, with links to the official sources.", href: "/compliance/" },
  { title: "Documents and publications", text: "The registry of public documents, with version, approval status and review dates.", href: "/documents/" },
  { title: "Report a concern", text: "Whistleblowing, fraud, data breaches, security issues and privacy complaints.", href: "/report/" },
]), { eyebrow: "Related", title: "More on governance" })}`,
  },
  {
    path: "/compliance/", title: "Regulatory Compliance", trail: [["Governance", "/governance/"], ["Regulatory compliance", "/compliance/"]],
    description: "The South African regulatory frameworks that apply to Lunanele Holdings and its subsidiaries, with links to official regulatory sources.",
    body: () => `${hero({ eyebrow: "Regulatory compliance", title: "The laws we operate under.", lead: "This page lists the South African frameworks that apply to the group and links to each official source. It describes what applies; it is not a certificate of compliance." })}
${band(table(["Framework", "Regulator or custodian", "Why it applies to us"], REGULATION.map((r) => [`<a href="${r.url}" rel="noopener">${esc(r.area)}</a>`, esc(r.body), esc(r.applies)])) +
  note("<strong>What we do not claim.</strong> This website publishes no B-BBEE certificate, tax compliance status, CIDB grading, professional registration or financial-services licence, because none has been verified for publication. When one is issued, it will be listed in the <a href=\"/documents/\">document registry</a> with its number and expiry date. Anyone presenting such a certificate in Lunanele's name that is not listed there should be treated as suspect.", "warn"), { eyebrow: "Frameworks", title: "Applicable legislation and codes" })}
${band(cards([
  { title: "Companies Act and CIPC", text: "Registers, annual returns, director changes and beneficial ownership filings are kept and filed by the company secretariat." },
  { title: "POPIA and PAIA", text: "An Information Officer function, privacy notices, data subject rights and a PAIA manual (in preparation).", href: "/privacy-centre/", more: "Privacy centre" },
  { title: "Financial-sector law", text: "Lunanele Capital and FX Trading offer no financial services, deposits or investments to the public, so no licence is held or claimed.", href: "/capital/", more: "Lunanele Capital" },
  { title: "Cybercrimes Act", text: "Security testing only with written authorisation and agreed scope; cybercrime incidents reported as the Act requires.", href: "/report/security/", more: "Security reporting" },
  { title: "Employment and safety", text: "Written employment terms, fair procedures and health and safety controls on every workplace and site.", href: "/careers/", more: "Careers" },
  { title: "ECT Act", text: "The information that section 43 requires a website to publish is on the About page.", href: "/about/", more: "Company information" },
]), { alt: true, eyebrow: "How we address them", title: "Our approach by area" })}`,
  },
  {
    path: "/documents/", title: "Document and Publication Centre", trail: [["Governance", "/governance/"], ["Documents and publications", "/documents/"]],
    description: "The Lunanele Holdings document registry: public documents with classification, version, approval status, publication and review dates, and responsible department.",
    body: () => `${hero({ eyebrow: "Document and publication centre", title: "Document registry.", lead: "Only documents approved for publication can be opened here. Documents in preparation are listed so you know they are coming. Confidential documents are never published." })}
${band(table(["Document", "Classification", "Version", "Approval status", "Published", "Next review", "Responsible"], DOCUMENTS.map((d) => [d.href ? `<a href="${d.href}">${esc(d.name)}</a>` : esc(d.name), esc(d.cls), esc(d.version), esc(d.status), d.published === "—" ? "—" : fmtDate(d.published), d.review === "—" ? "—" : fmtDate(d.review), esc(d.dept)])) +
  note("Confidential records, including the Memorandum of Incorporation, ownership registers, identity documents, internal financial information, security procedures and legal correspondence, are not published. Requests for records can be made under <a href=\"/paia/\">PAIA</a>."), { eyebrow: "Registry", title: "Public documents" })}`,
  },
  {
    path: "/privacy-centre/", title: "Privacy Centre and Website Privacy Notice", trail: [["Governance", "/governance/"], ["Privacy centre", "/privacy-centre/"]],
    description: "The Lunanele Holdings privacy centre and website privacy notice: what personal information we collect, why, how we protect it and your rights under POPIA.",
    body: () => `${hero({ eyebrow: "Privacy centre", title: "Your personal information, handled with care.", lead: "This notice explains how Lunanele Holdings (Pty) Ltd processes personal information collected through this website, as the Protection of Personal Information Act (POPIA) requires. Version 1.0, effective 10 December 2026." })}
${band(`<div class="prose">
<h3 id="who">Who is responsible</h3><p>The responsible party is ${esc(SITE.legalName)} (CIPC ${SITE.cipc}), ${esc(SITE.address)}. Where you contact a subsidiary through this website, the holding company receives your message and passes it to that subsidiary.</p>
<h3 id="enquiries">Enquiry forms</h3><p>When you send an enquiry we collect your name, email address, organisation (optional), topic and message, together with the page you sent it from, your country as reported by our hosting provider, and your browser type. We use them only to reply to you and to route your enquiry to the right company. We store them in a database hosted by Cloudflare, accessible only to signed-in authorised staff, and send a copy to our corporate relations mailbox.</p>
<p>Please do not send identity numbers, banking details, health information or other special personal information through the forms.</p>
<h3>Lawful basis</h3><p>We process enquiry information with your consent, which you give by ticking the box on the form, and to take steps you have asked for (POPIA section 11).</p>
<h3 id="analytics">Visit statistics</h3><p>If, and only if, you click Allow, Google Analytics counts visits and which pages are used, with IP anonymisation and advertising features switched off. Your choice is stored in your browser. You can change it at any time with the “Analytics choice” link at the bottom of every page.</p>
<h3>WhatsApp and email</h3><p>If you contact us by WhatsApp or email, those services process your message under their own terms. We use the content only to reply.</p>
<h3>Sharing</h3><p>We do not sell personal information. We share it only with service providers that host or deliver our systems (for example Cloudflare and Google Workspace), with a group company where your enquiry concerns it, or where the law requires. Some providers process information outside South Africa; we rely on POPIA section 72 safeguards for those transfers.</p>
<h3>Security</h3><p>Data is encrypted in transit, access requires authentication, and changes to records are logged. If a breach affecting your information occurs, we will notify the Information Regulator and affected people as POPIA section 22 requires.</p>
<h3>Retention</h3><p>We keep enquiry records only as long as needed to deal with your enquiry and any follow-up, or as the law requires, and then delete them. Records are reviewed for deletion at least once a year.</p>
<h3 id="rights">Your rights</h3><p>You may ask what information we hold about you, ask us to correct or delete it, object to processing, and withdraw consent. See <a href="/popia/">POPIA information</a> for how. You may also complain to the ${IR}.</p>
<h3 id="information-officer">Information Officer</h3><p>Under POPIA and PAIA the head of a private body is its Information Officer unless another person is designated. Privacy requests: ${emailLine("privacy", "Privacy request: attention Information Officer")}</p>
</div>`, { eyebrow: "Website privacy notice", title: "How this website uses personal information" })}
${band(cards([
  { title: "POPIA information", text: "Your rights and how to exercise them.", href: "/popia/" },
  { title: "PAIA information", text: "How to request access to records.", href: "/paia/" },
  { title: "Report a data breach", text: "If you believe personal information held by Lunanele has been exposed.", href: "/report/data-breach/" },
  { title: "Candidate privacy notice", text: "How we handle job applicants' information.", href: "/careers/#candidate-privacy" },
]), { alt: true, eyebrow: "Privacy topics", title: "More in the privacy centre" })}`,
  },
  {
    path: "/popia/", title: "POPIA Information Centre", trail: [["Governance", "/governance/"], ["Privacy centre", "/privacy-centre/"], ["POPIA", "/popia/"]],
    description: "POPIA information from Lunanele Holdings: your rights as a data subject, how to make a request, and how to complain to the Information Regulator.",
    body: () => `${hero({ eyebrow: "POPIA information centre", title: "Your rights under POPIA.", lead: "The Protection of Personal Information Act 4 of 2013 gives you rights over the personal information that Lunanele and its subsidiaries hold about you." })}
${band(`<div class="tablewrap"><table><thead><tr><th>Right</th><th>What you can ask</th><th>POPIA</th></tr></thead><tbody>
<tr><td>Access</td><td>Whether we hold information about you, and a description or copy of it</td><td>Section 23</td></tr>
<tr><td>Correction and deletion</td><td>That inaccurate, irrelevant, excessive or unlawfully obtained information be corrected or deleted</td><td>Section 24</td></tr>
<tr><td>Objection</td><td>That we stop processing your information on certain grounds, including for direct marketing</td><td>Sections 11(3) and 69</td></tr>
<tr><td>Withdraw consent</td><td>Withdraw consent you gave, for future processing</td><td>Section 11(2)(b)</td></tr>
<tr><td>Complaint</td><td>Complain to the Information Regulator</td><td>Section 74</td></tr>
</tbody></table></div>`, { eyebrow: "Data subject rights", title: "What you can ask us" })}
${band(`<div class="steps"><div><h3>Send your request</h3><p>${emailLine("privacy", "POPIA request")}</p></div><div><h3>We verify your identity</h3><p>We confirm who you are before releasing or changing information, to protect you.</p></div><div><h3>We respond</h3><p>Within a reasonable time and the periods the law sets, explaining any refusal and your options.</p></div></div>
${note(`If you are not satisfied, you may complain to the ${IR}. Prescribed forms for objections and correction requests are published by the Regulator.`)}`, { alt: true, eyebrow: "How to make a request", title: "Three steps" })}`,
  },
  {
    path: "/paia/", title: "PAIA Information Centre", trail: [["Governance", "/governance/"], ["Privacy centre", "/privacy-centre/"], ["PAIA", "/paia/"]],
    description: "PAIA information from Lunanele Holdings: how to request access to records of a private body, and the status of our PAIA manual.",
    body: () => `${hero({ eyebrow: "PAIA information centre", title: "Access to information.", lead: "The Promotion of Access to Information Act 2 of 2000 lets you request records held by a private body where you need them to exercise or protect a right." })}
${band(`${note("<strong>Our PAIA manual is in preparation.</strong> Draft manuals for the holding company and its subsidiaries have been prepared and are awaiting approval. They will be published in the <a href=\"/documents/\">document registry</a> once approved. You do not have to wait for the manual to make a request.", "warn")}
<div class="prose"><h3>How to request a record</h3><ol>
<li>Complete the prescribed request form for a private body (published by the <a href="https://inforegulator.org.za/">Information Regulator</a>).</li>
<li>Say which records you want, which company holds them, and which right you need them to exercise or protect.</li>
<li>Send it to the Information Officer: ${emailLine("informationofficer", "PAIA request: attention Information Officer")}</li>
<li>A prescribed request fee and access fee may apply. We will tell you before any fee is payable.</li></ol>
<h3>Records that may be refused</h3><p>PAIA protects some records, including other people's personal information, commercially confidential information, privileged legal records and records whose release could endanger security. Any refusal will give reasons and explain your options.</p></div>`, { eyebrow: "Requests", title: "Making a PAIA request" })}`,
  },
  {
    path: "/website-terms/", title: "Website Terms of Use", trail: [["Governance", "/governance/"], ["Website terms of use", "/website-terms/"]],
    description: "The terms of use of lunaneleholdings.com, the website of Lunanele Holdings (Pty) Ltd.",
    body: () => `${hero({ eyebrow: "Website terms of use", title: "Terms of use of this website.", lead: "Version 1.0, effective 10 December 2026. These terms apply to lunaneleholdings.com. Products have their own terms, shown when you sign up." })}
${band(`<div class="prose">
<h3>1. Who we are</h3><p>This website is operated by ${esc(SITE.legalName)}, CIPC ${SITE.cipc}, ${esc(SITE.address)}. Contact: <a href="mailto:${PRIMARY_EMAIL}">${PRIMARY_EMAIL}</a>.</p>
<h3>2. Information only, not an offer</h3><p>Content on this website is general information about the group. It is not an offer to sell shares, investments or financial products, not financial, legal or tax advice, and not a binding offer to contract. Products marked planned or in development are not available.</p>
<h3>3. Accuracy</h3><p>We work to keep the website accurate and up to date and mark the status of our activities and products. Information may change without notice.</p>
<h3>4. Intellectual property</h3><p>The Lunanele names, logos and website content belong to the group. You may share links and quote short extracts with attribution. Any other use needs our written permission. Logos may be used by media only as described in the <a href="/media/#brand">media centre</a>.</p>
<h3>5. Acceptable use</h3><p>Do not attempt to gain unauthorised access to our systems, interfere with the website, send malicious code, or use the website to impersonate Lunanele. Report vulnerabilities through the <a href="/report/security/">security reporting page</a>.</p>
<h3>6. Links</h3><p>Links to official and third-party websites are provided for convenience. We are not responsible for their content.</p>
<h3>7. Liability</h3><p>To the extent the law allows, Lunanele is not liable for loss arising from use of this website. Nothing in these terms limits rights you have under the Consumer Protection Act or other law that cannot be excluded.</p>
<h3>8. Privacy</h3><p>See the <a href="/privacy-centre/">privacy centre</a>.</p>
<h3>9. Law</h3><p>These terms are governed by the law of the Republic of South Africa.</p>
</div>`, { eyebrow: "Terms", title: "The terms" })}`,
  },
];
