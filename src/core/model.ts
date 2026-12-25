import { MODEL } from "./model-data";

// Must match ml/features.py exactly. tests/model.test.ts compares the two.
const URL_RE = /(?:https?:\/\/|www\.)\S+|(?<![\p{L}\p{N}_])(?:[a-z0-9-]+\.)+(?:com|in|net|org|info|xyz|top|online|site|club|shop|live|app|link|ly|me|cc|co|gd|icu|vip)(?![\p{L}\p{N}_])(?:\/\S*)?/gu;
// Exact official hosts only: "sbi.co.in.evil.top" and "gov.in-pay.com" must not match.
export const OFFICIAL_RE = /(?<![\p{L}\p{N}_.@\/-])(?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:gov\.in|nic\.in|bank\.in|hdfcbank\.com|icicibank\.com|axisbank\.com|kotak\.com|sbi\.co\.in|onlinesbi\.sbi|pnbindia\.in|bankofbaroda\.in|irctc\.co\.in|npci\.org\.in|rbi\.org\.in|airtel\.in|jio\.com|amazon\.in|flipkart\.com|bluedart\.com|paytm\.com)(?![\p{L}\p{N}_.@:-]*[\p{L}\p{N}_@])(?:\/\S*)?/gu;
const ID_RE = /[a-z0-9._-]{2,}@[a-z][a-z0-9.-]*/gu;
const MONEY_RE = /(?:₹|(?<![\p{L}\p{N}_])(?:rs\.?|inr))\s*[0-9][0-9,.]*|[$£€]\s*[0-9][0-9,.]*/gu;
const PHONE_RE = /\+?[0-9](?:[\s-]?[0-9]){9,12}/gu;
const TOKEN_RE = /[\p{L}\p{M}]+|\p{Nd}+/gu;
const DIGIT = /^\p{Nd}/u;
const MASK = (1 << MODEL.bits) - 1;
const WEIGHTS = Int8Array.from(atob(MODEL.weights), (char) => char.charCodeAt(0));

function tokenize(text: string): string[] {
  const plain = text.normalize("NFKC").toLowerCase()
    .replace(OFFICIAL_RE, " zzofficial ").replace(URL_RE, " zzurl ").replace(ID_RE, " zzid ").replace(MONEY_RE, " zzmoney ").replace(PHONE_RE, " zzphone ");
  return (plain.match(TOKEN_RE) ?? []).slice(0, 400).map((token) => (DIGIT.test(token) ? "zznum" : token));
}

function hash(value: string): number {
  let h = 2166136261;
  for (const char of value) h = Math.imul(h ^ (char.codePointAt(0) ?? 0), 16777619) >>> 0;
  return (h ^ (h >>> 15)) & MASK;
}

export interface ModelResult { readonly score: number; readonly words: readonly string[] }

/** Score a message on this device. Above 0 leans scam. Also names the words that counted most. */
export function scoreMessage(text: string): ModelResult {
  const tokens = tokenize(text);
  const seen = new Set<number>();
  const byWord = new Map<string, number>();
  let sum = 0;
  const add = (feature: string, word: string): void => {
    const index = hash(feature);
    if (seen.has(index)) return;
    seen.add(index);
    const weight = WEIGHTS[index] ?? 0;
    sum += weight;
    byWord.set(word, (byWord.get(word) ?? 0) + weight);
  };
  tokens.forEach((word, i) => {
    add(`w:${word}`, word);
    if (i > 0) add(`b:${tokens[i - 1]} ${word}`, word);
    if (word.startsWith("zz")) return;
    const chars = Array.from(`^${word}$`);
    for (let j = 0; j + 4 <= chars.length; j += 1) add(`c:${chars.slice(j, j + 4).join("")}`, word);
  });
  const score = (sum * MODEL.scale) / Math.sqrt(seen.size || 1) + MODEL.bias;
  const words = [...byWord].filter(([word, weight]) => weight > 0 && !word.startsWith("zz") && word.length > 2)
    .sort((a, b) => b[1] - a[1]).slice(0, 4).map(([word]) => word);
  return { score, words };
}
