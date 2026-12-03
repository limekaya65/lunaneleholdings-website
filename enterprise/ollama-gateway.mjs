// Deploy as a Worker with no routes, preview URLs, or workers.dev hostname.
export default {
  async fetch(request, env) {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/api/generate") {
      return new Response(null, { status: 404 });
    }
    if (!/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(env.OLLAMA_ACCESS_ORIGIN ?? "") ||
        !env.OLLAMA_ACCESS_ID || !env.OLLAMA_ACCESS_SECRET || !env.OLLAMA_MODEL) {
      return new Response(null, { status: 503 });
    }

    const input = await request.json();
    if (input.model !== env.OLLAMA_MODEL || typeof input.prompt !== "string" || input.prompt.length > 256) {
      return new Response(null, { status: 400 });
    }
    const response = await fetch(env.OLLAMA_ACCESS_ORIGIN + "/api/generate", {
      method: "POST",
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
      headers: {
        "Content-Type": "application/json",
        "CF-Access-Client-Id": env.OLLAMA_ACCESS_ID,
        "CF-Access-Client-Secret": env.OLLAMA_ACCESS_SECRET,
      },
      body: JSON.stringify({ model: env.OLLAMA_MODEL, prompt: input.prompt, stream: false, options: { num_predict: 256 } }),
    });
    if (!response.ok || !response.body) return new Response(null, { status: 502 });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let size = 0;
    let content = "";
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > 16384) {
          await reader.cancel();
          return new Response(null, { status: 502 });
        }
        content += decoder.decode(value, { stream: true });
      }
      const { response: draft } = JSON.parse(content + decoder.decode());
      return typeof draft === "string" && draft.length <= 4000
        ? Response.json({ response: draft })
        : new Response(null, { status: 502 });
    } catch {
      return new Response(null, { status: 502 });
    } finally {
      reader.releaseLock();
    }
  },
};
