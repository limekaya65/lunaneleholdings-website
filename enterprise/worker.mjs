import { subjectFor } from "./auth.mjs";
import { modules, canWrite, transition, canCreate } from "./policy.mjs";
import { landing, consolePage, browserScript } from "./ui.mjs";

const headers = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};
const json = (data, status = 200) => Response.json(data, { status, headers });
const fail = (status, error) => json({ error }, status);
const html = body => new Response(body, { headers: { ...headers, "Content-Type": "text/html;charset=utf-8" } });

async function bodyOf(request) {
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json" || !request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 16384) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    const body = JSON.parse(text + decoder.decode());
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

async function database(env) {
  if (!env.ENTITY_DB || !env.ENTITY || !env.ENVIRONMENT ||
      !["standard", "restricted-fx"].includes(env.ENTITY_PROFILE)) return null;
  const entry = await env.ENTITY_DB.prepare("SELECT entity, environment FROM installation WHERE singleton = 1").first();
  return entry?.entity === env.ENTITY && entry.environment === env.ENVIRONMENT ? env.ENTITY_DB : null;
}

function log(db, actor, action, scope, target = null) {
  return db.prepare("INSERT INTO audit (actor, action, scope, target) VALUES (?, ?, ?, ?)").bind(actor, action, scope, target);
}

function retention(env, kind) {
  try {
    const days = JSON.parse(env.RETENTION_DAYS ?? "{}")[kind];
    return Number.isSafeInteger(days) && days > 0 && days <= 36500 ? days * 86400 : null;
  } catch {
    return null;
  }
}

const validText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const publicEnabled = env => canCreate("lead", env.ENTITY_PROFILE) &&
  Boolean(retention(env, "lead") && env.NOTICE_VERSION && env.INTAKE_LAWFUL_BASIS && env.INTAKE_NOTICE);

async function intake(request, env, db) {
  if (!publicEnabled(env) || !env.INTAKE_LIMIT) return fail(503, "Collection is unavailable");
  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip || !(await env.INTAKE_LIMIT.limit({ key: ip })).success) return fail(429, "Try again later");
  const body = await bodyOf(request);
  if (body?.website) return json({ accepted: true }, 202);
  if (body?.notice !== env.NOTICE_VERSION || body?.acknowledged !== true ||
      !validText(body.name, 120) || !validText(body.email, 254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) ||
      (body.point && !validText(body.point, 64))) return fail(400, "Check the contact fields and privacy notice");
  if (body.point && !await db.prepare(
    "SELECT id FROM records WHERE id = ? AND kind = 'collection-point' AND state = 'approved' AND (expires_at IS NULL OR expires_at > unixepoch())",
  ).bind(body.point).first()) return fail(400, "Choose an active collection point");
  const id = crypto.randomUUID();
  await db.batch([
    db.prepare(`INSERT INTO records (id, module, kind, title, details, created_by, last_actor, expires_at)
      VALUES (?, 'collect', 'lead', ?, ?, 'public:intake', 'public:intake', unixepoch() + ?)`)
      .bind(id, body.name.trim(), JSON.stringify({ email: body.email.trim(), point: body.point || null }), retention(env, "lead")),
    db.prepare("INSERT INTO intake_receipts (record_id, notice_version, purpose, lawful_basis) VALUES (?, ?, ?, ?)")
      .bind(id, env.NOTICE_VERSION, "respond-to-enquiry", env.INTAKE_LAWFUL_BASIS),
  ]);
  return json({ accepted: true }, 202);
}

async function list(db, actor, scope, after, scopes, search = "") {
  if (typeof search !== "string" || search.length > 100) return fail(400, "Invalid search");
  if (after !== null && !/^\d+$/.test(after)) return fail(400, "Invalid cursor");
  let query;
  if (scope === "leip") {
    const allowed = [...scopes.keys()].filter(key => Object.hasOwn(modules, key) && modules[key].kinds);
    if (!allowed.length) {
      await log(db, actor, "read", scope).run();
      return json({ records: [] });
    }
    query = db.prepare(`SELECT module, state, count(*) AS total FROM records
      WHERE module IN (${allowed.map(() => "?").join(",")}) AND (expires_at > unixepoch() OR expires_at IS NULL)
      GROUP BY module, state ORDER BY module, state`).bind(...allowed);
  } else if (scope === "audit") {
    query = db.prepare("SELECT seq, at, actor, action, scope, target FROM audit WHERE seq < ? ORDER BY seq DESC LIMIT 51")
      .bind(after === null ? Number.MAX_SAFE_INTEGER : Number(after));
  } else {
    query = db.prepare(`SELECT rowid AS cursor, id, kind,
      CASE WHEN expires_at <= unixepoch() THEN '[Expired held record]' ELSE title END AS title,
      CASE WHEN expires_at <= unixepoch() THEN '' ELSE details END AS details, state, created_at, version, hold
      FROM records WHERE module = ? AND rowid < ? AND (length(?) = 0 OR
      (expires_at > unixepoch() AND (instr(lower(title), lower(?)) > 0 OR instr(lower(details), lower(?)) > 0))) AND
      (expires_at > unixepoch() OR expires_at IS NULL OR (hold = 1 AND ? = 1))
      ORDER BY rowid DESC LIMIT 51`).bind(scope, after === null ? Number.MAX_SAFE_INTEGER : Number(after), search, search, search,
      Number(["approver", "founder"].includes(scopes.get("comply"))));
  }
  const [result] = await db.batch([query, log(db, actor, "read", scope)]);
  const records = result.results.slice(0, 50);
  return json({ records, next: result.results.length > 50 ? (records.at(-1).seq ?? records.at(-1).cursor) : null });
}

async function create(request, env, db, actor, scope, role) {
  if (!canWrite(role)) return fail(403, "Scope denied");
  const body = await bodyOf(request);
  if (!modules[scope].kinds?.includes(body?.kind) || !validText(body.title, 160) || !validText(body.details, 4000)) {
    return fail(400, "Choose a record type and supply a title and details");
  }
  if (!canCreate(body.kind, env.ENTITY_PROFILE)) return fail(403, "Activity restricted for this entity");
  const ttl = retention(env, body.kind);
  if (!ttl) return fail(503, "Retention schedule required for this type");
  const id = crypto.randomUUID();
  await db.prepare(`INSERT INTO records (id, module, kind, title, details, created_by, last_actor, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, unixepoch() + ?)`)
    .bind(id, scope, body.kind, body.title.trim(), body.details.trim(), actor, actor, ttl).run();
  return json({ id }, 201);
}

async function change(request, env, db, actor, scope, scopes, id) {
  const body = await bodyOf(request);
  if (!Number.isSafeInteger(body?.version) || body.version < 1) return fail(400, "Record version required");
  const record = await db.prepare("SELECT kind, state, created_by, submitted_by FROM records WHERE module = ? AND id = ?").bind(scope, id).first();
  if (!record) return fail(404, "Record unavailable");
  if (!canCreate(record.kind, env.ENTITY_PROFILE)) return fail(403, "Activity restricted for this entity");

  if (typeof body.hold === "boolean") {
    if (!["approver", "founder"].includes(scopes.get("comply"))) return fail(403, "Compliance approval required");
    const hold = Number(body.hold);
    const linkedId = record.kind === "lead" ? "crm-" + id
      : record.kind === "relationship" && id.startsWith("crm-") ? id.slice(4) : id;
    const result = await db.prepare(`WITH authorized AS MATERIALIZED (
        SELECT id FROM records WHERE module = ? AND id = ? AND version = ? AND hold <> ?
      )
      UPDATE records SET hold = ?, last_actor = ?, version = version + 1
      WHERE id IN (?, ?) AND hold <> ? AND EXISTS (SELECT 1 FROM authorized)`)
      .bind(scope, id, body.version, hold, hold, actor, id, linkedId, hold).run();
    return result.meta.changes ? json({ updated: true }) : fail(409, "Reload this record");
  }

  const publishing = record.kind === "public-content" && scopes.get(scope) === "publisher" &&
    ((record.state === "approved" && body.state === "published" && env.PUBLISH_MEDIA === "enabled") ||
     (record.state === "published" && body.state === "withdrawn"));
  if (!publishing && !transition(record, body.state, actor, scopes.get(scope))) return fail(403, "Transition denied");
  const result = await db.prepare(`UPDATE records SET state = ?, last_actor = ?, version = version + 1,
    submitted_by = CASE WHEN ? = 'submitted' THEN ? ELSE submitted_by END
    WHERE module = ? AND id = ? AND version = ? AND state = ? AND expires_at > unixepoch()`)
    .bind(body.state, actor, body.state, actor, scope, id, body.version, record.state).run();
  return result.meta.changes ? json({ updated: true }) : fail(409, "Reload this record");
}

async function convert(env, db, actor, scopes, id) {
  if (!canWrite(scopes.get("collect")) || !canWrite(scopes.get("crm")) ||
      !canCreate("relationship", env.ENTITY_PROFILE)) return fail(403, "Collection and CRM write access required");
  const ttl = retention(env, "relationship");
  if (!ttl) return fail(503, "Retention schedule required for relationships");
  const [result] = await db.batch([
    db.prepare(`INSERT INTO records (id, module, kind, title, details, created_by, last_actor, expires_at, hold)
      SELECT 'crm-' || id, 'crm', 'relationship', title, details, ?, ?, min(expires_at, unixepoch() + ?), hold
      FROM records WHERE id = ? AND module = 'collect' AND kind = 'lead' AND state = 'approved'
        AND expires_at > unixepoch()`).bind(actor, actor, ttl, id),
    db.prepare(`UPDATE records SET state = 'converted', last_actor = ?, version = version + 1
      WHERE id = ? AND module = 'collect' AND kind = 'lead' AND state = 'approved' AND expires_at > unixepoch()
      AND EXISTS (SELECT 1 FROM records AS crm WHERE crm.id = 'crm-' || records.id)`).bind(actor, id),
  ]);
  return result.meta.changes ? json({ id: "crm-" + id }, 201) : fail(409, "An active approved lead is required");
}

const draftPrompts = {
  knowledge: "Draft a generic outline for an internal research note.",
  media: "Draft a generic content planning checklist.",
  mail: "Draft a neutral generic acknowledgement that an enquiry was received. Make no promises.",
};

async function draft(env, db, actor, scope, role) {
  if (!canWrite(role) || env.ENTITY_PROFILE !== "standard") return fail(403, "Scope denied");
  if (!env.OLLAMA || !env.OLLAMA_MODEL || !Object.hasOwn(draftPrompts, scope)) return fail(503, "Private drafting is unavailable");
  await log(db, actor, "draft-requested", scope).run();
  const response = await env.OLLAMA.fetch("https://ollama.internal/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: env.OLLAMA_MODEL, prompt: draftPrompts[scope], stream: false, options: { num_predict: 256 } }),
    signal: AbortSignal.timeout(10000),
  });
  const payload = response.ok ? await response.json() : null;
  if (!validText(payload?.response, 4000)) return fail(502, "Draft engine unavailable");
  await log(db, actor, "draft-returned", scope).run();
  return json({ draft: payload.response });
}

export async function handle(request, env, authenticate = subjectFor) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  if (method === "GET" && path === "/") return html(landing(env, publicEnabled(env)));
  if (method === "GET" && path === "/interface.js") {
    return new Response(browserScript, { headers: { ...headers, "Content-Type": "text/javascript;charset=utf-8" } });
  }
  if (method === "POST" && request.headers.get("Origin") !== url.origin) return fail(403, "Origin denied");
  if (path === "/api/publications" && method === "GET") {
    if (env.PUBLISH_MEDIA !== "enabled" || env.ENTITY_PROFILE !== "standard") return fail(404, "Not found");
    const db = await database(env);
    if (!db) return fail(503, "Publications unavailable");
    const { results } = await db.prepare(`SELECT title, details FROM records
      WHERE module = 'media' AND kind = 'public-content' AND state = 'published'
      AND expires_at > unixepoch() ORDER BY rowid DESC LIMIT 25`).all();
    return json({ records: results });
  }
  if (path === "/api/intake" && method === "POST") {
    const db = await database(env);
    return db ? intake(request, env, db) : fail(503, "Collection is unavailable");
  }
  if (path !== "/workspace" && !path.startsWith("/api/workspace/")) return fail(404, "Not found");
  const actor = await authenticate(request, env);
  if (!actor) return fail(401, "Staff sign-in required");
  const db = await database(env);
  if (!db) return fail(503, "Entity database is unavailable");
  const { results } = await db.prepare("SELECT scope, role FROM grants WHERE subject = ?").bind(actor).all();
  const scopes = new Map(results.map(row => [row.scope, row.role]).filter(([scope]) => Object.hasOwn(modules, scope)));
  if (!scopes.size) {
    await log(db, actor, "denied", "workspace").run();
    return fail(403, "No entity grants");
  }
  if (path === "/workspace" && method === "GET") {
    await log(db, actor, "open", "workspace").run();
    return html(consolePage(env.ENTITY, scopes));
  }
  const match = /^\/api\/workspace\/([a-z]+)(?:\/([a-z0-9-]{1,64}))?(?:\/(convert))?$/.exec(path);
  if (!match || !Object.hasOwn(modules, match[1])) return fail(404, "Not found");
  const [, scope, id, action] = match;
  if (!scopes.has(scope)) {
    await log(db, actor, "denied", scope).run();
    return fail(403, "Scope denied");
  }
  let response;
  if (method === "GET" && !id) response = await list(db, actor, scope, url.searchParams.get("after"), scopes);
  else if (method === "POST" && id === "search" && !action && modules[scope].kinds) {
    const body = await bodyOf(request);
    response = body ? await list(db, actor, scope, body.after ?? null, scopes, body.query ?? "") : fail(400, "Invalid search");
  }
  else if (method === "POST" && id === "draft" && !action) response = await draft(env, db, actor, scope, scopes.get(scope));
  else if (method === "POST" && scope === "collect" && action === "convert") response = await convert(env, db, actor, scopes, id);
  else if (method === "POST" && id && !action && modules[scope].kinds) response = await change(request, env, db, actor, scope, scopes, id);
  else if (method === "POST" && !id && modules[scope].kinds) response = await create(request, env, db, actor, scope, scopes.get(scope));
  else return fail(405, "Method unavailable");
  if (response.status >= 400) await log(db, actor, "request-failed:" + response.status, scope, id ?? null).run();
  return response;
}

export async function purge(env) {
  const db = await database(env);
  if (!db) throw new Error("Entity database unavailable");
  await db.prepare(`DELETE FROM records WHERE id IN (
    SELECT id FROM records WHERE expires_at <= unixepoch() AND hold = 0 ORDER BY expires_at LIMIT 500
  )`).run();
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch {
      console.error("enterprise_request_failed");
      return fail(500, "Request failed");
    }
  },
  async scheduled(_event, env) {
    await purge(env);
  },
};
