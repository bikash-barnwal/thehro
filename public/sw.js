// Keeps the page working without internet, and receives messages shared from other apps.
const CACHE = "thehro-v2";
const INBOX = "thehro-shared";

async function install() {
  const cache = await caches.open(CACHE);
  const page = await fetch("./", { cache: "no-cache" });
  if (!page.ok) throw new Error(`Page answered ${page.status}`);
  const html = await page.clone().text();
  await cache.put("./", page);
  // Built file names change with each release, so read them from the page itself.
  const files = [...html.matchAll(/(?:src|href)="(?:\.\/)?((?:assets\/)?[\w.-]+\.(?:js|css|svg|webmanifest))"/g)].map((match) => match[1]);
  await cache.addAll([...new Set([...files, "assets/core.js", "site-actions.js", "shared-reads.js"])]);
  await self.skipWaiting();
}

async function activate() {
  for (const name of await caches.keys()) if (name.startsWith("thehro-v") && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
}

/** Newest copy first. The saved copy is used only when the network fails. */
async function answer(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.status === 200) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    // Some hosts send "Vary: Origin", which would hide the saved copy from script requests.
    const saved = (await cache.match(request, { ignoreVary: true })) ?? (request.mode === "navigate" ? await cache.match("./") : undefined);
    if (saved) return saved;
    throw error;
  }
}

/** The shared message stays on this device: it goes to a cache the page empties, never to the server. */
async function receive(request) {
  const form = await request.formData();
  const inbox = await caches.open(INBOX);
  const text = ["title", "text", "url"].map((key) => form.get(key)).filter((part) => typeof part === "string" && part).join("\n");
  const image = form.get("image");
  if (text) await inbox.put("text", new Response(text));
  if (image instanceof File && image.size > 0) await inbox.put("image", new Response(image));
  return Response.redirect("./#shared", 303);
}

self.addEventListener("install", (event) => event.waitUntil(install()));
self.addEventListener("activate", (event) => event.waitUntil(activate()));
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (event.request.method === "POST" && url.pathname === new URL("share", self.registration.scope).pathname) return event.respondWith(receive(event.request));
  if (event.request.method === "GET") event.respondWith(answer(event.request));
});
