# lunanele-email: hardened replacement

**Why this is needed.** The deployed `lunanele-email` Worker answers any website (CORS `*`) and puts form fields into an HTML email unchanged. Anyone who finds its address can send formatted mail, including links, to relations@ that appears to come from the website. Its source is not in any repository. This folder holds a reviewed replacement.

**What changes:**
- It refuses requests from the public internet and sends no CORS headers.
- It removes line breaks from the subject and caps the length of each field.
- Its error messages no longer reveal internal details.

The website's and the gateway's emails work as before: both call it through a service binding, and the invoice HTML still renders.

## Deploy

This takes about 5 minutes and costs nothing. The existing email binding is kept.

1. Go to Cloudflare dashboard → Workers & Pages → **lunanele-email** → **Edit code**.
2. Replace the whole file with `worker.js` from this folder, then click **Deploy**.
3. Under **Settings → Domains & Routes**:
   - switch off **workers.dev** and **Preview URLs**;
   - remove any custom domain or route.

   The Worker only needs to be reachable through service bindings.
4. Test it:
   - Submit the website contact form. The email should still reach relations@.
   - Open the Worker's old workers.dev address in a browser. It should no longer load.

**Rollback:** Workers & Pages → lunanele-email → Deployments → previous version → Rollback.

Tests: `node --test ops/lunanele-email/worker.test.mjs`
