// lunanele-email: sends notifications to relations@lunaneleholdings.com.
// Hardened replacement for the deployed version (reviewed 11 December 2026).
//
// Who may call it: only other Lunanele Workers through a service binding
// (lunaneleholdings-website and lunanele-gateway, binding EMAILER). Those callers
// already escape visitor input; the gateway deliberately sends a little HTML in
// invoice notices, so the message body is passed through for them.
//
// What changed from the deployed version:
//  - No CORS: browsers on other websites can no longer call it.
//  - Requests that arrive from the public internet are refused. Cloudflare adds
//    CF-Connecting-IP to every request from the internet; service-binding calls
//    made by our Workers do not carry it.
//  - Line breaks are removed from the subject, and field lengths are capped.
//  - Errors no longer reveal internal details.
//  - The plain-text copy has HTML tags removed.

const MAX = { name: 200, email: 254, message: 20000 };
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const oneLine = (v, max) => String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
const toText = (html) => String(html).replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

export function fromInternet(request) {
  return request.headers.has("CF-Connecting-IP");
}

export default {
  async fetch(request, env) {
    if (fromInternet(request)) return json({ error: "Not found" }, 404);
    const url = new URL(request.url);

    if (url.pathname === "/" && request.method === "GET") return new Response("ok");

    if (url.pathname === "/api/contact" && request.method === "POST") {
      let data;
      try { data = await request.json(); } catch { return json({ success: false, error: "Invalid JSON." }, 400); }
      const name = oneLine(data?.name, MAX.name);
      const email = oneLine(data?.email, MAX.email);
      const message = String(data?.message ?? "").slice(0, MAX.message);
      if (!name || !email || !message.trim()) return json({ success: false, error: "Name, email, and message are required." }, 400);
      try {
        const res = await env.EMAIL.send({
          from: "relations@lunaneleholdings.com",
          to: "relations@lunaneleholdings.com",
          subject: "New contact form message from " + name,
          html: "<h2>New message from your website</h2><p><strong>Name:</strong> " + name + "</p><p><strong>Email:</strong> " + email +
            "</p><p><strong>Message:</strong></p><p>" + message.replace(/\n/g, "<br>") + "</p>",
          text: "New message from your website\n\nName: " + toText(name) + "\nEmail: " + toText(email) + "\nMessage: " + toText(message),
        });
        return json({ success: true, messageId: res?.messageId });
      } catch (err) {
        console.error("send failed", err);
        return json({ success: false, error: "Could not send." }, 502);
      }
    }
    return json({ error: "Not found" }, 404);
  },
};
