import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

test("deployment generation isolates staging, production, and protected legacy resources", t => {
  const folder = mkdtempSync(join(tmpdir(), "luna-deployment-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const manifest = join(folder, "manifest.json");
  const script = fileURLToPath(new URL("../ops/config.mjs", import.meta.url));
  const entity = "synthetic-holdings";
  const stage = (environment, suffix) => ({
    databaseName: "lunanele-enterprise-" + entity + "-" + environment,
    hostname: entity + "-" + environment + ".lunaneleholdings.com",
    databaseId: "11111111-1111-4111-8111-11111111111" + suffix,
    issuer: "https://synthetic.cloudflareaccess.com", audience: suffix.repeat(64),
    rateNamespace: "100" + suffix,
  });
  const staging = stage("staging", "1");
  const production = stage("production", "2");
  function generate(target, config) {
    writeFileSync(manifest, JSON.stringify({ entity, profile: "standard", ...config }));
    return spawnSync(process.execPath, [script, target, manifest], { encoding: "utf8" });
  }

  const localStage = generate("staging", { staging });
  assert.equal(localStage.status, 0, localStage.stderr);
  const config = JSON.parse(localStage.stdout);
  assert.equal(config.workers_dev, false);
  assert.equal(config.preview_urls, false);
  assert.equal(config.vars.ENVIRONMENT, "staging");
  assert.equal(config.d1_databases[0].database_id, staging.databaseId);
  assert.equal(generate("production", { staging }).status, 1);
  assert.equal(generate("production", { staging, production }).status, 0);
  assert.equal(generate("production", { staging, production: { ...production, databaseId: staging.databaseId } }).status, 1);
  assert.equal(generate("staging", { staging: { ...staging, hostname: "tech.lunaneleholdings.com" } }).status, 1);
  assert.equal(generate("staging", { staging: { ...staging, databaseId: "734b24ca-0af8-4339-b01e-f0baa92e9a83" } }).status, 1);
});
