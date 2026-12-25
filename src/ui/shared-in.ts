// A message or picture shared to the installed app from WhatsApp or SMS.
// sw.js keeps it on this device, and it is deleted as soon as it is read.
const INBOX = "thehro-shared";
let text: string | null = null;
let image: Blob | null = null;

export async function loadShared(): Promise<void> {
  if (location.hash !== "#shared" || !("caches" in window)) return;
  history.replaceState(null, "", location.pathname);
  const inbox = await caches.open(INBOX);
  const [savedText, savedImage] = await Promise.all([inbox.match("text"), inbox.match("image")]);
  text = (await savedText?.text()) || null;
  image = (await savedImage?.blob()) ?? null;
  await caches.delete(INBOX);
}

export const hasShared = (): boolean => text !== null || image !== null;
export function takeSharedText(): string | null { const value = text; text = null; return value; }
export function takeSharedImage(): Blob | null { const value = image; image = null; return value; }
