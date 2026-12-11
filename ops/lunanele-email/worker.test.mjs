import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.js";

const sent = [];
const env = { EMAIL: { send: async (m) => { sent.push(m); return { messageId: "m1" }; } } };
const req = (body, headers = {}) => new Request("https://lunanele-email/api/contact",
  { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });

test("internet requests are refused, with no CORS", async () => {
  const res = await worker.fetch(req({ name: "a", email: "b", message: "c" }, { "CF-Connecting-IP": "203.0.113.1" }), env);
  assert.equal(res.status, 404);
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), null);
  const pre = await worker.fetch(new Request("https://x/api/contact", { method: "OPTIONS", headers: { "CF-Connecting-IP": "1.1.1.1" } }), env);
  assert.equal(pre.headers.get("Access-Control-Allow-Origin"), null);
  assert.equal(sent.length, 0);
});

test("service-binding call sends one email with a single-line subject", async () => {
  const res = await worker.fetch(req({ name: "Jo\r\nBcc: x@evil.test", email: "jo@example.com", message: "Hi &lt;b&gt;\nthere" }), env);
  assert.equal(res.status, 200);
  const m = sent.at(-1);
  assert.ok(!/[\r\n]/.test(m.subject));
  assert.equal(m.to, "relations@lunaneleholdings.com");
  assert.match(m.text, /Hi <b>\nthere/);
  assert.match(m.html, /Hi &lt;b&gt;<br>there/);
});

test("gateway invoice HTML still renders", async () => {
  await worker.fetch(req({ name: "Invoice LT-1 ready", email: "c@example.com", message: 'Invoice <strong>LT-1</strong> <a href="https://x">x</a>' }), env);
  assert.match(sent.at(-1).html, /<strong>LT-1<\/strong>/);
});

test("missing fields and bad JSON are rejected; errors are generic", async () => {
  assert.equal((await worker.fetch(req({ name: "a" }), env)).status, 400);
  const bad = await worker.fetch(new Request("https://x/api/contact", { method: "POST", body: "{" }), env);
  assert.equal(bad.status, 400);
  const fail = await worker.fetch(req({ name: "a", email: "b", message: "c" }), { EMAIL: { send: async () => { throw new Error("secret detail"); } } });
  assert.equal(fail.status, 502);
  assert.ok(!(await fail.text()).includes("secret"));
});
