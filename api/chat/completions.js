// The free assistant: passes a chat request to Cloudflare Workers AI with this site's
// own key. The key is read here, on the server, from the CLOUDFLARE_API_TOKEN setting in Vercel. It is
// never sent to the browser, written to a log or put in an error message. A visitor who adds
// their own key does not use this file: their browser calls their provider directly.

/** The only model a caller can use, so nobody can spend the daily allowance on a larger one. */
export const MODEL = "@cf/google/gemma-4-26b-a4b-it";
/**
 * Requests per visitor per day. One answer can take several. Cloudflare also caps the whole
 * account at 10,000 free Neurons a day. On its free plan, requests then fail instead of costing money.
 */
export const DAILY_LIMIT = 30;
const MAX_BODY_BYTES = 200_000;
const MAX_ANSWER_TOKENS = 8000;
const MAX_VISITORS = 10_000;

const TEXT = {
  origin: "This assistant only works from its own page.",
  tooBig: "This chat is too long for the free assistant. Select New chat and try again. / चैट बहुत लंबी है। New chat दबाकर फिर कोशिश करें।",
  invalid: "The chat request was not valid.",
  used: "Today's free limit is used up. Add your own key in AI model settings, or come back tomorrow. / आज की मुफ़्त सीमा पूरी हो गई। AI model settings में अपनी key डालें या कल आएँ।",
  down: "The free assistant is not available right now. Add your own key in AI model settings, or try later. / मुफ़्त सहायक अभी उपलब्ध नहीं है। AI model settings में अपनी key डालें या बाद में आएँ।",
};

// The count is kept in this server copy's memory, so it can restart early. It shares the
// allowance fairly; Cloudflare's own cap is the firm limit.
let day = "";
const used = new Map();
function takeTurn(visitor) {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day || used.size >= MAX_VISITORS) { day = today; used.clear(); }
  const count = used.get(visitor) ?? 0;
  if (count >= DAILY_LIMIT) return false;
  used.set(visitor, count + 1);
  return true;
}

// The runtime shows a plain-text refusal to the visitor as it is.
const refuse = (status, text) => new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

function fromThisSite(request) {
  try {
    return new URL(request.headers.get("origin")).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}

export async function POST(request) {
  if (!fromThisSite(request)) return refuse(403, TEXT.origin);
  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) return refuse(413, TEXT.tooBig);
  let body;
  try { body = JSON.parse(raw); } catch { return refuse(400, TEXT.invalid); }
  if (!Array.isArray(body?.messages) || body.messages.length === 0) return refuse(400, TEXT.invalid);
  const key = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const account = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  if (!key || !/^[0-9a-f]{32}$/i.test(account ?? "")) return refuse(503, TEXT.down);
  if (!takeTurn(request.headers.get("x-real-ip") ?? "unknown")) return refuse(429, TEXT.used);

  // Only these fields are passed on, so a caller cannot choose another model or other options.
  const tools = Array.isArray(body.tools) && body.tools.length > 0 ? { tools: body.tools, tool_choice: "auto" } : {};
  let reply;
  try {
    reply = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/v1/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, messages: body.messages, ...tools, stream: true, max_tokens: MAX_ANSWER_TOKENS, chat_template_kwargs: { enable_thinking: false } }),
      signal: request.signal,
    });
  } catch (error) {
    console.error("Cloudflare could not be reached:", error?.name);
    return refuse(502, TEXT.down);
  }
  if (!reply.ok || !reply.body) {
    // Log the status only: a provider's error can repeat the chat or part of the key.
    console.error("Cloudflare answered", reply.status);
    await reply.body?.cancel();
    return reply.status === 429 ? refuse(429, TEXT.used) : refuse(502, TEXT.down);
  }
  return new Response(reply.body, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" } });
}
