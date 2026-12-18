import { readFileSync } from "node:fs";

const [target, manifest] = process.argv.slice(2);
if (!["staging", "production"].includes(target) || !manifest) {
  throw new Error("Usage: node enterprise/ops/config.mjs staging|production /private/manifest.json");
}
const config = JSON.parse(readFileSync(manifest, "utf8"));
const entries = [["staging", config.staging]];
if (config.production !== undefined || target === "production") entries.push(["production", config.production]);
if (!/^[a-z0-9][a-z0-9-]{1,30}$/.test(config.entity ?? "") ||
    !["standard", "restricted-fx"].includes(config.profile) ||
    (/(^|-)fx(-|$)/.test(config.entity) && config.profile !== "restricted-fx") ||
    entries.some(([, entry]) => !entry || typeof entry !== "object")) throw new Error("Invalid entity manifest");

const legacyIds = new Set([
  "734b24ca-0af8-4339-b01e-f0baa92e9a83",
  "6e0459e1-58c1-4045-ad4a-b1bf98474ce6",
  "00000000-0000-0000-0000-000000000001",
]);
for (const [stage, item] of entries) {
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(item.databaseId ?? "") ||
      legacyIds.has(item.databaseId) ||
      item.databaseName !== "lunanele-enterprise-" + config.entity + "-" + stage ||
      item.hostname !== config.entity + "-" + stage + ".lunaneleholdings.com" ||
      !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(item.issuer ?? "") ||
      !/^[a-f0-9]{64}$/.test(item.audience ?? "") ||
      !/^[1-9][0-9]{0,8}$/.test(item.rateNamespace ?? "") ||
      (item.ollama && !/^lunanele-ollama-[a-z0-9-]+$/.test(item.ollama))) {
    throw new Error("Invalid deployment entry or legacy binding");
  }
}
if (config.production) {
  for (const key of ["databaseId", "databaseName", "hostname", "audience", "rateNamespace"]) {
    if (config.staging[key] === config.production[key]) throw new Error("Environment resources must differ: " + key);
  }
  if (config.staging.ollama && config.staging.ollama === config.production.ollama) {
    throw new Error("Separate Ollama gateway bindings required");
  }
}
const item = config[target];
console.log(JSON.stringify({
  name: "lunanele-enterprise-" + config.entity + "-" + target,
  main: "worker.mjs",
  compatibility_date: "2026-12-03",
  workers_dev: false,
  preview_urls: false,
  routes: [{ pattern: item.hostname, custom_domain: true }],
  observability: {
    enabled: true,
    logs: { enabled: true, invocation_logs: false },
    traces: { enabled: false },
  },
  vars: {
    ENTITY: config.entity,
    ENTITY_PROFILE: config.profile,
    ENVIRONMENT: target,
    ACCESS_ISSUER: item.issuer,
    ACCESS_AUDIENCE: item.audience,
  },
  d1_databases: [{
    binding: "ENTITY_DB",
    database_name: item.databaseName,
    database_id: item.databaseId,
    migrations_dir: "migrations",
  }],
  ratelimits: [{ name: "INTAKE_LIMIT", namespace_id: String(item.rateNamespace), simple: { limit: 5, period: 60 } }],
  services: item.ollama ? [{ binding: "OLLAMA", service: item.ollama }] : [],
  triggers: { crons: ["*/15 * * * *"] },
}, null, 2));
