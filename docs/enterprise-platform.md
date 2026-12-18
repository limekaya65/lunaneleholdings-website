# Lunanele Digital Home

The enterprise Worker is a separate Wrangler project inside this repository. Each deployment runs on a dedicated entity and environment hostname, with one precisely bound D1 database. There is no shared subsidiary database. The existing live website, database configuration, migrations, mail service and gateway remain on their original deployment path.

## Implemented workflows

| Capability | Implementation | Remaining integration or acceptance gate |
| --- | --- | --- |
| Digital Home | Public business directory, optional contact intake and optional approved publications | Brand and content approval, DNS, WAF and accessibility sign-off |
| LunaCollect | Approved collection links, privacy notice receipt, lead review and idempotent conversion to CRM | Bot-management tuning, source reporting and any offline point provisioning |
| LunaCRM | Relationship and opportunity registers, scoped search, review and conversion | Contact verification, commercial lifecycle requirements and migration from legacy tables |
| LunaKnowledge | Research and article registers, text search and optional generic Ollama drafts | Document repository, file controls and approved research sources |
| LunaComply | Privacy-request, incident and processing registers, retention policy, metadata audit and linked legal holds | Verified subject identity, access/correction/deletion fulfilment, data discovery, evidence vault, audit archive retention and Information Officer sign-off |
| LunaCore | Maker-checker decisions, reserved-matter approval, audited status changes and collection-to-CRM workflow | External integrations and execution workers, the reserved-matter register and delegation matrix |
| LEIP | Counts by state for modules the current entity user can already access | Approved entity-to-group reporting contracts and executive metric definitions |
| LunaMedia | Campaign and content registers, generic drafting, independent approval, release and withdrawal via a distinct publisher role | External channel distribution, campaign analytics and approved publishing policy |
| LunaMail | Manual routing-case and response-draft queues, scoped access, generic drafts and independent approval | Mailbox/provider connection, inbound authentication and routing rules, delivery, sending policy and monitoring |

## Security and processing

- D1 is SQLite-based. The platform uses a separate database per entity and environment, a matching `installation` marker, verified Cloudflare Access app JWTs and per-entity, per-module grants. Database selection comes from deployment bindings. Requests supply neither database selection nor authorization identity.
- Each user is `reader`, `operator`, `approver`, `founder` or, for LunaMedia, `publisher`, per scope. `leip` intersects reports with granted module scopes. The `audit` grant gives entity-wide access to audit metadata and requires separate authorization. Revoke grants during offboarding.
- The origin verifies RSA signatures, validity time, user token type, issuer and app audience. The dedicated Access applications must require MFA for **all** workspace users. MFA is enforced through the issuer/Access policy and needs a real account acceptance test. Disallow Bypass, OTP-only, service tokens and any alternate unauthenticated origin for these staff paths. Use separate Access audiences per deployment.
- Submissions and approvals occur as separate authenticated actions. Creators and submitters cannot approve their own items. Only a Founder-granted user can decide a reserved item. Neither AI nor application decisions trigger trading, payouts, mail delivery or legal action. Restricted FX deployments reject acquisition, commercial requests, media publishing, AI drafting and workflow decisions. Configure the restricted profile only after verifying the entity and permitted activities.
- Retention limits are required for all record types. Public intake collects name and email to respond to the request. It records the notice version, configured lawful basis and acknowledgement. Acknowledgement does not establish a consent basis. Approved notice text and lawful basis are deployment inputs. Conversion does not extend the original retention clock. Cron purges in bounded batches and preserves linked holds. Expired held details are suppressed from normal reads. Subject discovery outside these records and lawful hold review remain operational requirements.
- Record and grant mutations emit append-only database audit events. Private list access and report reads are logged transactionally. Audit events record actor, scope, action and target, without copying record content. Audit administrators, failed anonymous sign-ins, edge requests, provider operations and DB administrator actions require external identity and infrastructure audit evidence. Database administrator tamper resistance requires an independently protected export. Set the audit retention and archival policy before collecting live data.
- Ollama is optional and receives fixed generic prompts plus the configured model. It receives no records, inbound messages, credentials or uploaded files. Generated text is displayed for review. For live OCR, classification, RAG or drafting against private records, approve a separate data flow.

## API

| Method and path | Behavior |
| --- | --- |
| `GET /` | Public Digital Home |
| `POST /api/intake` | Same-origin JSON with `name`, `email`, `notice`, `acknowledged`, optional approved `point` |
| `GET /api/publications` | Feed of explicitly published content when enabled |
| `GET /workspace` | Staff interface |
| `GET /api/workspace/{scope}` | Scoped listing or aggregate report. Optional `after` cursor |
| `POST /api/workspace/{scope}` | Create with `kind`, `title`, `details` |
| `POST /api/workspace/{scope}/search` | Search with `query` and optional `after`. Search text is not placed in URL logs |
| `POST /api/workspace/{scope}/{id}` | Update with `version` and an allowed `state` or boolean `hold` |
| `POST /api/workspace/collect/{id}/convert` | Convert an active approved lead in the same entity |
| `POST /api/workspace/{scope}/draft` | Generic draft for knowledge, media or mail, if enabled |

POST requests need the exact origin header. Staff routes need both an Access user token and a matching local grant. Use the returned `next` cursor for pagination. Refresh on a 409 stale-version response.

## Operations and acceptance

Run all commands from the repository root unless stated otherwise.

```sh
node --test enterprise/test/*.test.mjs
npx --yes wrangler@4.170.0 d1 migrations apply lunanele-enterprise-local --config enterprise/wrangler.toml --local
npx --yes wrangler@4.170.0 dev --config enterprise/wrangler.toml
```

Local public pages work directly. Protected actions use a verified Access token even in local development. Tests exercise SQL and route handlers with synthetic in-memory data, and signed test tokens exercise verification. Use staging with real test IdP identities for the browser sign-in check.

1. Record the legal entity roster, approved profile and owner for each deployment. Allocate one new D1 database per entity per environment. Record the database name `lunanele-enterprise-{entity}-{environment}`. The generator rejects the known legacy databases and matching staging/production resources. Independently verify unique database IDs across all manifests.
2. Set up Access for `/workspace` and all `/api/workspace/*` paths. Obtain the dedicated app audience and issuer for each environment. Require phishing-resistant MFA via the IdP and deny identities outside the authorized group. Test rejection of unsigned headers, missing MFA, an expired session, users without grants, and a production token at staging. Configure WAF and rate limiting for public intake.
3. Create an offline manifest with top-level `entity`, `profile` and `staging`. Add the `production` entry when provisioning production resources. Each environment needs `databaseName`, `databaseId`, `hostname` in the form `{entity}-{environment}.lunaneleholdings.com`, `issuer`, `audience`, and `rateNamespace`. An optional `ollama` is the private gateway Worker service name. Generate configuration with `node enterprise/ops/config.mjs staging /private/manifest.json > enterprise/wrangler.staging.generated.json`. Use the same command with `production` and a separate file only after authorization. The repository CI performs local checks only.
4. Verify the generated binding and apply the enterprise migration only to the new staging database. Seed `installation` with singleton 1 and the exact environment and entity. Add grants using verified IdP subjects and scope names. Keep bootstrap scripts containing identity information in the private operations system. Record the actual administrator and authorization in that system alongside the platform's grant audit events.
5. Deploy the isolated staging Worker using its generated configuration after step 2 is verified. Configure `RETENTION_DAYS` as an approved JSON object of integer days per record type. Enable public collection only with `NOTICE_VERSION`, `INTAKE_LAWFUL_BASIS` and `INTAKE_NOTICE`. Enable external publication with `PUBLISH_MEDIA=enabled` only after sign-off. Store runtime configuration and secrets in Cloudflare, outside GitHub.
6. For Ollama, run a private instance and connect it through a Tunnel protected by an Access service-auth policy. Deploy `enterprise/ollama-gateway.mjs` as a route-free Worker bound only to the relevant environment. Configure `OLLAMA_ACCESS_ORIGIN`, `OLLAMA_ACCESS_ID`, `OLLAMA_ACCESS_SECRET` and `OLLAMA_MODEL` there. Configure the same model in the enterprise Worker. Verify timeout and disabled behavior with a synthetic prompt.
7. Test workflow and privacy controls in staging. Demonstrate a held lead surviving expiry with its CRM counterpart, a normal lead expiring, a denied FX commercial action, independent Founder approval, and documentable restoration. Confirm processor agreements, regions, privacy notice, retention, least privilege, accessibility, telemetry, audit export, recovery and authorized sign-off. Then authorize the production Worker, database, domains, config and change window separately. Merging into `main` can trigger the legacy publishing path and requires review.

### Backup and recovery

Schedule `enterprise/ops/backup.sh GENERATED_CONFIG ENTITY_DATABASE AGE_RECIPIENT DESTINATION_DIRECTORY` on a private backup runner after authorizing the connection. Supply an encrypted private `PRIVATE_BACKUP_SCRATCH` directory for the transient SQL export and an entity-specific age recipient. The destination should be an access-logged, off-site encrypted backup store with retention and version lock. Keep the decryption key outside source control and test restoration quarterly or as required by the approved objectives. Configure D1 point-in-time recovery and monitor backup freshness separately.

For recovery, freeze writes to the affected enterprise Worker using an approved change window. Restore to a fresh isolated database using a selected time-travel point or decrypt and import the export on a private runner. Verify installation identity, counts, audit continuity, grants, holds, expiry, and suppression of any data deleted after the backup. Update the deployment binding only after verification and approval. Run a smoke test and document recovery time and data loss. Roll back application releases through Worker version controls only when the schema is backward compatible. Keep the legacy bindings out of every enterprise restore operation.
