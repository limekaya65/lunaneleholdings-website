import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { handle, purge } from "../worker.mjs";
import { subjectFor } from "../auth.mjs";

function setup() {
  const sql = new DatabaseSync(":memory:");
  sql.exec(readFileSync(new URL("../migrations/0001_enterprise.sql", import.meta.url), "utf8"));
  sql.exec(`INSERT INTO installation VALUES (1, 'test-entity', 'local');
    INSERT INTO grants VALUES ('operator', 'core', 'operator'), ('operator', 'collect', 'operator'),
      ('operator', 'crm', 'operator'), ('operator', 'knowledge', 'operator'), ('approver', 'core', 'approver'),
      ('approver', 'collect', 'approver'), ('founder', 'core', 'founder'),
      ('reporter', 'leip', 'reader'), ('reporter', 'core', 'reader'), ('auditor', 'audit', 'reader'),
      ('privacy', 'collect', 'reader'), ('privacy', 'comply', 'approver');`);
  const db = {
    prepare(query) {
      const statement = sql.prepare(query);
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        first() { return statement.get(...args); },
        all() { return { results: statement.all(...args) }; },
        run() { return { meta: statement.run(...args) }; },
        execute() { return /^SELECT/.test(query.trim()) ? this.all() : this.run(); },
      };
    },
    batch(statements) {
      sql.exec("BEGIN");
      try {
        const results = statements.map(statement => statement.execute());
        sql.exec("COMMIT");
        return results;
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    },
  };
  const env = {
    ENTITY_DB: db, ENTITY: "test-entity", ENTITY_PROFILE: "standard", ENVIRONMENT: "local",
    RETENTION_DAYS: JSON.stringify({ reserved: 30, lead: 7, relationship: 45, article: 30 }),
    INTAKE_NOTICE: "Synthetic privacy notice", NOTICE_VERSION: "test-v1",
    INTAKE_LAWFUL_BASIS: "synthetic", INTAKE_LIMIT: { limit: async () => ({ success: true }) },
  };
  async function request(path, actor, body, origin = "https://example.test") {
    const options = { headers: { "CF-Connecting-IP": "192.0.2.1", Origin: origin } };
    if (body !== undefined) {
      options.method = "POST";
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
    return handle(new Request("https://example.test" + path, options), env, async () => actor);
  }
  return { sql, env, request };
}
const base = "/api/workspace/";
const lead = { name: "Synthetic", email: "synthetic@example.test", notice: "test-v1", acknowledged: true };

test("resource scopes, entity installation, origin and anonymous access fail closed", async () => {
  const { env, request } = setup();
  assert.equal((await request(base + "crm", null)).status, 401);
  assert.equal((await request(base + "crm", "approver")).status, 403);
  assert.equal((await request(base + "audit", "operator")).status, 403);
  assert.equal((await request(base + "core", "operator", {}, "https://elsewhere.test")).status, 403);
  assert.equal((await request(base + "core", "reporter", {})).status, 403);
  env.ENTITY = "different-entity";
  assert.equal((await request(base + "core", "operator")).status, 503);
  env.ENTITY = "test-entity";
  env.ENVIRONMENT = "staging";
  assert.equal((await request(base + "core", "operator")).status, 503);
});

test("reserved decisions require a separate Founder and reject stale state changes", async () => {
  const { request } = setup();
  const create = await request(base + "core", "operator", { kind: "reserved", title: "Test decision", details: "Synthetic" });
  assert.equal(create.status, 201);
  const { id } = await create.json();
  const path = base + "core/" + id;
  assert.equal((await request(path, "operator", { state: "submitted", version: 1 })).status, 200);
  assert.equal((await request(path, "approver", { state: "approved", version: 2 })).status, 403);
  assert.equal((await request(path, "founder", { state: "approved", version: 1 })).status, 409);
  assert.equal((await request(path, "founder", { state: "approved", version: 2 })).status, 200);
  const own = await request(base + "core", "founder", { kind: "reserved", title: "Own decision", details: "Synthetic" });
  const ownPath = base + "core/" + (await own.json()).id;
  assert.equal((await request(ownPath, "founder", { state: "submitted", version: 1 })).status, 200);
  assert.equal((await request(ownPath, "founder", { state: "approved", version: 2 })).status, 403);
  const report = await (await request(base + "leip", "reporter")).json();
  assert.ok(report.records.every(row => row.module === "core" && !("title" in row)));
});

test("public collection records notice, converts once, and purges data on schedule", async () => {
  const { sql, env, request } = setup();
  assert.equal((await request("/api/intake", null, { ...lead, notice: "old" })).status, 400);
  assert.equal((await request("/api/intake", null, lead)).status, 202);
  const { record_id: id } = sql.prepare("SELECT record_id FROM intake_receipts").get();
  const path = base + "collect/" + id;
  assert.equal((await request(path + "/convert", "operator", {})).status, 409);
  assert.equal((await request(path, "operator", { state: "submitted", version: 1 })).status, 200);
  assert.equal((await request(path, "approver", { state: "approved", version: 2 })).status, 200);
  assert.equal((await request(path + "/convert", "operator", {})).status, 201);
  assert.equal((await request(path + "/convert", "operator", {})).status, 409);
  assert.equal(sql.prepare("SELECT count(DISTINCT expires_at) AS n FROM records").get().n, 1);
  assert.equal((await request(path, "privacy", { hold: true, version: 4 })).status, 200);
  sql.exec("UPDATE records SET expires_at = 1");
  await purge(env);
  assert.equal(sql.prepare("SELECT count(*) AS n FROM records").get().n, 2);
  const held = (await (await request(base + "collect", "privacy")).json()).records[0];
  assert.equal(held.title, "[Expired held record]");
  assert.equal(held.details, "");
  assert.equal((await request(path, "privacy", { hold: false, version: 5 })).status, 200);
  await purge(env);
  assert.equal(sql.prepare("SELECT count(*) AS n FROM records").get().n, 0);
  assert.equal(sql.prepare("SELECT count(*) AS n FROM intake_receipts").get().n, 0);
  const audit = (await (await request(base + "audit", "auditor")).json()).records;
  assert.ok(audit.some(row => row.action === "purge"));
  assert.ok(!JSON.stringify(audit).includes("synthetic@example.test"));
  assert.throws(() => sql.exec("DELETE FROM audit"), /append only/);
});

test("restricted FX rejects lead acquisition, regulated requests and AI drafts", async () => {
  const { env, request } = setup();
  env.ENTITY_PROFILE = "restricted-fx";
  assert.equal((await request("/api/intake", null, lead)).status, 503);
  assert.equal((await request(base + "core", "operator", { kind: "reserved", title: "Test", details: "Test" })).status, 403);
  assert.equal((await request(base + "knowledge/draft", "operator", {})).status, 403);
  assert.equal((await request(base + "knowledge", "operator", { kind: "article", title: "Test", details: "Test" })).status, 201);
});

test("Access verifies signed identity and rejects forged, expired, wrong audience and service tokens", async () => {
  const env = { ACCESS_ISSUER: "https://example.cloudflareaccess.com", ACCESS_AUDIENCE: "test-audience" };
  const pair = await crypto.subtle.generateKey({
    name: "RSASSA-PKCS1-v1_5", hash: "SHA-256", modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
  }, true, ["sign", "verify"]);
  const publicKey = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const keys = async (url, options) => {
    assert.equal(url, env.ACCESS_ISSUER + "/cdn-cgi/access/certs");
    assert.equal(options.redirect, "manual");
    return Response.json({ keys: [{ ...publicKey, kid: "test" }] });
  };
  const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const claims = { sub: "test-subject", email: "staff@example.test", iss: env.ACCESS_ISSUER,
    aud: [env.ACCESS_AUDIENCE], type: "app", iat: now - 3, exp: now + 90 };
  async function check(overrides, tamper = false) {
    const header = encode({ alg: "RS256", kid: "test" });
    const body = header + "." + encode({ ...claims, ...overrides });
    const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, Buffer.from(body));
    const token = (tamper ? header + "." + encode({ ...claims, sub: "founder" }) : body) +
      "." + Buffer.from(signature).toString("base64url");
    return subjectFor(new Request("https://example.test", { headers: { "Cf-Access-Jwt-Assertion": token } }), env, keys);
  }
  assert.equal(await check({}), "test-subject");
  assert.equal(await check({}, true), null);
  assert.equal(await check({ exp: now - 1 }), null);
  assert.equal(await check({ aud: ["other"] }), null);
  assert.equal(await check({ type: "service" }), null);
});

test("LunaMedia requires independent approval and a separate publisher grant", async () => {
  const { sql, env, request } = setup();
  sql.exec(`INSERT INTO grants VALUES ('editor', 'media', 'operator'), ('reviewer', 'media', 'approver'),
    ('publisher', 'media', 'publisher');`);
  env.RETENTION_DAYS = JSON.stringify({ "public-content": 30 });
  const create = await request(base + "media", "editor", { kind: "public-content", title: "Synthetic release", details: "Public text" });
  const { id } = await create.json();
  const path = base + "media/" + id;
  assert.equal((await request(path, "editor", { state: "submitted", version: 1 })).status, 200);
  assert.equal((await request(path, "reviewer", { state: "approved", version: 2 })).status, 200);
  assert.equal((await request(path, "publisher", { state: "published", version: 3 })).status, 403);
  env.PUBLISH_MEDIA = "enabled";
  assert.equal((await request(path, "reviewer", { state: "published", version: 3 })).status, 403);
  assert.equal((await request(path, "publisher", { state: "published", version: 3 })).status, 200);
  const publicFeed = await (await request("/api/publications")).json();
  assert.deepEqual(publicFeed.records, [{ title: "Synthetic release", details: "Public text" }]);
  const results = await (await request(base + "media/search", "editor", { query: "synthetic" })).json();
  assert.equal(results.records.length, 1);
  assert.equal((await request(base + "media/search", "operator", { query: "synthetic" })).status, 403);
  assert.equal((await request(path, "publisher", { state: "withdrawn", version: 4 })).status, 200);
  assert.equal((await (await request("/api/publications")).json()).records.length, 0);
});
