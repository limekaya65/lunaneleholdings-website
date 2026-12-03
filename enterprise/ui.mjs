import { modules, canWrite } from "./policy.mjs";

const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

function page(title, content) {
  return `<!doctype html><html lang="en-ZA"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Lunanele Digital Home</title>
<style>
:root{color-scheme:light;font-family:system-ui,sans-serif;color:#17322c;background:#f7f5ed}
*{box-sizing:border-box}body{margin:0}header{background:#173b32;color:#fff;padding:1.35rem max(1rem,calc((100vw - 70rem)/2));display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap}
header a{color:#fff}main{max-width:72rem;margin:auto;padding:2rem 1rem 4rem}
h1{font-family:Georgia,serif;font-size:clamp(2.3rem,6vw,4.5rem);line-height:1.05;margin:.5rem 0 1rem}
p{line-height:1.55;max-width:65ch}a{color:#16493b}nav,.actions{display:flex;gap:.6rem;flex-wrap:wrap}
button,input,textarea,select{font:inherit}button{padding:.55rem .85rem;border:1px solid #376050;border-radius:.35rem;background:#245646;color:#fff;cursor:pointer}button[disabled]{opacity:.55;cursor:wait}
button[aria-pressed="true"]{background:#102b23;outline:2px solid #5b8f75;outline-offset:2px}
section,form,article{margin-top:1rem}form,article{padding:1rem;border:1px solid #c6d0c4;border-radius:.55rem;background:#fff}
form{max-width:38rem}label{display:block;margin:.65rem 0}input:not([type=checkbox]),textarea,select{display:block;width:100%;padding:.5rem;border:1px solid #648070;border-radius:.25rem}
textarea{min-height:7rem}article h3{margin:.15rem 0}article p{white-space:pre-wrap;overflow-wrap:anywhere}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));gap:1rem}.grid article{margin:0}[hidden]{display:none!important}
</style>
<script src="/interface.js" defer></script></head><body>
<header><a href="/">Lunanele Digital Home</a><a href="/workspace">Staff workspace</a></header>
<main>${content}</main></body></html>`;
}

export function landing(env, enabled) {
  return page("Home", `<h1>Lunanele Digital Home</h1>
<p>Explore the Lunanele Holdings business ecosystem and reach the relevant team.</p>
<div class="grid">
<article><h2>Agriculture</h2><a href="https://lunaneleholdings.com/agriculture/">Explore agriculture</a></article>
<article><h2>Infrastructure</h2><a href="https://lunaneleholdings.com/infrastructure/">Explore infrastructure</a></article>
<article><h2>Financial services</h2><a href="https://lunaneleholdings.com/financial/">Explore financial services</a></article>
</div>
${env.PUBLISH_MEDIA === "enabled" && env.ENTITY_PROFILE === "standard" ? '<section><h2>Latest publications</h2><div id="publications"></div></section>' : ""}
${enabled ? `<section><h2>Ask us to contact you</h2>
<p id="notice">${escape(env.INTAKE_NOTICE)}</p>
<form id="intake" data-notice="${escape(env.NOTICE_VERSION)}">
<label>Name<input name="name" maxlength="120" autocomplete="name" required></label>
<label>Email<input name="email" type="email" maxlength="254" autocomplete="email" required></label>
<label><input name="acknowledged" type="checkbox" required aria-describedby="notice"> I have read the privacy notice.</label>
<button>Request contact</button><p role="status" id="intake-status"></p>
</form></section>` : ""}`);
}

export function consolePage(entity, scopes) {
  const navigation = Array.from(scopes, ([scope, role]) => `<button type="button" data-scope="${scope}"
 data-write="${canWrite(role)}" data-role="${role}" data-kinds="${modules[scope].kinds?.join(",") ?? ""}"
 aria-pressed="false">${modules[scope].label}</button>`).join("");
  return page("Staff workspace", `<h1>Staff workspace</h1><p>${escape(entity)}</p>
<nav aria-label="Workspace modules">${navigation}</nav>
<section aria-labelledby="module-title"><h2 id="module-title"></h2>
<p id="status" role="status"></p>
<form id="record-form" hidden>
<label>Record type<select name="kind" required></select></label>
<label>Title<input name="title" maxlength="160" required></label>
<label>Details<textarea name="details" maxlength="4000" required></textarea></label>
<button>Create record</button>
</form>
<button id="draft" type="button" hidden>Generate a generic draft</button><p id="draft-result"></p>
<label id="search-row" hidden>Search records<input id="search" type="search" maxlength="100"></label>
<div id="records"></div><button id="more" type="button" hidden>Load more</button></section>`);
}

export const browserScript = String.raw`
async function api(path, body) {
  const response = await fetch(path, body === undefined ? {} : {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request failed");
  return result;
}

const publications = document.getElementById("publications");
if (publications) {
  api("/api/publications").then(({ records }) => {
    for (const record of records) {
      const article = document.createElement("article");
      const heading = document.createElement("h3");
      const detail = document.createElement("p");
      heading.textContent = record.title;
      detail.textContent = record.details;
      article.append(heading, detail);
      publications.append(article);
    }
  }).catch(() => { publications.textContent = "Publications are temporarily unavailable."; });
}

const intake = document.getElementById("intake");
if (intake) {
  intake.addEventListener("submit", async event => {
    event.preventDefault();
    const button = intake.querySelector("button");
    const status = document.getElementById("intake-status");
    const fields = new FormData(intake);
    button.disabled = true;
    try {
      await api("/api/intake", {
        name: fields.get("name"), email: fields.get("email"), notice: intake.dataset.notice,
        acknowledged: fields.has("acknowledged"), point: new URLSearchParams(location.search).get("point"),
      });
      intake.reset();
      status.textContent = "Your request was received.";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
}

const buttons = Array.from(document.querySelectorAll("[data-scope]"));
if (buttons.length) {
  const records = document.getElementById("records");
  const status = document.getElementById("status");
  const form = document.getElementById("record-form");
  const draft = document.getElementById("draft");
  const draftResult = document.getElementById("draft-result");
  const more = document.getElementById("more");
  const search = document.getElementById("search");
  let selected;
  let generation = 0;
  let cursor;

  function line(parent, tag, value) {
    const element = document.createElement(tag);
    element.textContent = value;
    parent.append(element);
  }

  function action(parent, label, path, body) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", async () => {
      const active = selected;
      button.disabled = true;
      try {
        await api(path, body);
        if (active === selected) await load(active);
      } catch (error) {
        if (active === selected) status.textContent = error.message;
      } finally {
        button.disabled = false;
      }
    });
    parent.append(button);
  }

  async function load(button, append = false, keepSearch = false) {
    const run = ++generation;
    selected = button;
    const { scope, write, role, kinds } = button.dataset;
    const path = "/api/workspace/" + scope;
    for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
    document.getElementById("module-title").textContent = button.textContent;
    if (!append) {
      if (!keepSearch) search.value = "";
      document.getElementById("search-row").hidden = !kinds;
      form.reset();
      form.elements.kind.replaceChildren(...kinds.split(",").filter(Boolean).map(kind => new Option(kind, kind)));
      form.hidden = write !== "true" || !kinds;
      draft.hidden = write !== "true" || !["knowledge", "mail", "media"].includes(scope);
      draftResult.textContent = "";
      records.replaceChildren();
    }
    more.hidden = true;
    status.textContent = "Loading…";
    try {
      const result = search.value
        ? await api(path + "/search", { query: search.value, after: append ? cursor : null })
        : await api(append ? path + "?after=" + cursor : path);
      if (run !== generation) return;
      cursor = result.next;
      status.textContent = records.childElementCount || result.records.length ? "" : "No records yet.";
      for (const record of result.records) {
        const card = document.createElement("article");
        records.append(card);
        if (scope === "leip") {
          line(card, "h3", record.module + " · " + record.state);
          line(card, "p", String(record.total));
        } else if (scope === "audit") {
          line(card, "h3", record.scope + " · " + record.action);
          line(card, "p", new Date(record.at * 1000).toLocaleString() + " · " + record.actor + " · " + (record.target ?? ""));
        } else {
          const endpoint = path + "/" + record.id;
          line(card, "h3", record.title);
          line(card, "p", record.kind + " · " + record.state + (record.hold ? " · legal hold" : ""));
          line(card, "p", record.details);
          if (record.kind === "collection-point" && record.state === "approved") {
            const link = document.createElement("a");
            link.href = "/?point=" + encodeURIComponent(record.id);
            link.textContent = "Open collection link";
            card.append(link);
          }
          const actions = document.createElement("div");
          actions.className = "actions";
          card.append(actions);
          if (write === "true" && record.state === "open") action(actions, "Submit", endpoint, { state: "submitted", version: record.version });
          if (["approver", "founder"].includes(role) && record.state === "submitted" && (record.kind !== "reserved" || role === "founder")) {
            action(actions, "Approve", endpoint, { state: "approved", version: record.version });
            action(actions, "Reject", endpoint, { state: "rejected", version: record.version });
          }
          if (record.kind === "public-content" && record.state === "approved" && role === "publisher") {
            action(actions, "Publish externally", endpoint, { state: "published", version: record.version });
          }
          if (record.kind === "public-content" && record.state === "published" && role === "publisher") {
            action(actions, "Withdraw publication", endpoint, { state: "withdrawn", version: record.version });
          }
          if (record.kind === "lead" && record.state === "approved" && write === "true" &&
              buttons.some(item => item.dataset.scope === "crm" && item.dataset.write === "true")) {
            action(actions, "Convert to CRM", endpoint + "/convert", {});
          }
          if (buttons.some(item => item.dataset.scope === "comply" && ["approver", "founder"].includes(item.dataset.role))) {
            action(actions, record.hold ? "Release hold" : "Place hold", endpoint, { hold: !record.hold, version: record.version });
          }
        }
      }
      more.hidden = !cursor;
    } catch (error) {
      if (run === generation) status.textContent = error.message;
    }
  }

  for (const button of buttons) button.addEventListener("click", () => load(button));
  search.addEventListener("change", () => load(selected, false, true));
  more.addEventListener("click", () => load(selected, true));
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const active = selected;
    const submit = form.querySelector("button");
    submit.disabled = true;
    try {
      await api("/api/workspace/" + active.dataset.scope, Object.fromEntries(new FormData(form)));
      if (selected === active) await load(active);
    } catch (error) {
      if (selected === active) status.textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  });
  draft.addEventListener("click", async () => {
    const active = selected;
    draft.disabled = true;
    try {
      const result = await api("/api/workspace/" + active.dataset.scope + "/draft", {});
      if (selected === active) draftResult.textContent = result.draft;
    } catch (error) {
      if (selected === active) status.textContent = error.message;
    } finally {
      draft.disabled = false;
    }
  });
  load(buttons[0]);
}
`;
