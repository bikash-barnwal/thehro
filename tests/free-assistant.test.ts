import { afterEach, beforeEach, expect, it, vi } from "vitest";
// @ts-expect-error The server function is plain JavaScript.
import { DAILY_LIMIT, MODEL, POST } from "../api/chat/completions.js";

const KEY = "test-value-that-must-stay-on-the-server";
const ACCOUNT = "0123456789abcdef0123456789abcdef";
const upstream = vi.fn();
let visitor = 0;
const ask = (body: unknown, headers: Record<string, string> = {}): Promise<Response> =>
  POST(new Request("https://site.test/api/chat/completions", {
    method: "POST", body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { origin: "https://site.test", host: "site.test", "x-real-ip": `visitor-${visitor}`, ...headers },
  }));
const CHAT = { messages: [{ role: "user", content: "hello" }] };
const everything = async (reply: Response): Promise<string> => JSON.stringify([...reply.headers]) + (await reply.text());

beforeEach(() => {
  visitor += 1;
  vi.stubEnv("CLOUDFLARE_API_TOKEN", KEY);
  vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", ACCOUNT);
  vi.stubGlobal("fetch", upstream);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  upstream.mockReset().mockImplementation(async () => new Response("data: [DONE]\n\n", { headers: { "x-secret": KEY } }));
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it("sends the key to Cloudflare only, and never back to the browser", async () => {
  const reply = await ask(CHAT);
  expect(reply.status).toBe(200);
  expect(await everything(reply)).not.toContain(KEY);
  const [url, init] = upstream.mock.calls[0]!;
  expect(url).toBe(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/ai/v1/chat/completions`);
  expect(init.headers.Authorization).toBe(`Bearer ${KEY}`);
  expect(init.body).not.toContain(KEY);
});

it("hides the key when Cloudflare's error repeats it", async () => {
  upstream.mockImplementation(async () => new Response(`bad key ${KEY}`, { status: 401 }));
  const reply = await ask(CHAT);
  expect(reply.status).toBe(502);
  expect(await everything(reply)).not.toContain(KEY);
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(KEY);
});

it("uses only its own model, whatever the caller asks for", async () => {
  await ask({ ...CHAT, model: "paid/model", models: ["paid/model"], max_tokens: 999999, plugins: [{ id: "web" }] });
  const sent = JSON.parse(upstream.mock.calls[0]![1].body);
  expect(sent.model).toBe(MODEL);
  expect(Object.keys(sent).sort()).toEqual(["chat_template_kwargs", "max_tokens", "messages", "model", "stream"]);
});

it("refuses other sites, bad requests and very long chats before using the key", async () => {
  expect((await ask(CHAT, { origin: "https://other.test" })).status).toBe(403);
  expect((await ask("not json")).status).toBe(400);
  expect((await ask({ messages: [] })).status).toBe(400);
  expect((await ask({ messages: [{ role: "user", content: "x".repeat(200_001) }] })).status).toBe(413);
  expect(upstream).not.toHaveBeenCalled();
});

it(`gives each visitor ${DAILY_LIMIT} requests a day`, async () => {
  for (let i = 0; i < DAILY_LIMIT; i += 1) expect((await ask(CHAT)).status).toBe(200);
  const refused = await ask(CHAT);
  expect(refused.status).toBe(429);
  expect(refused.headers.get("Content-Type")).toContain("text/plain");
  expect((await ask(CHAT, { "x-real-ip": "someone-else" })).status).toBe(200);
});

it("says so plainly when the key is not set or the shared limit is used up", async () => {
  upstream.mockImplementation(async () => new Response("{}", { status: 429 }));
  expect(await (await ask(CHAT)).text()).toContain("free limit is used up");
  vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", "../other");
  expect((await ask(CHAT)).status).toBe(503);
  vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", ACCOUNT);
  vi.stubEnv("CLOUDFLARE_API_TOKEN", "");
  expect((await ask(CHAT)).status).toBe(503);
});
