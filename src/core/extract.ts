import { LINK } from "./check-message";
import { OFFICIAL_RE } from "./model";
import type { EntryKind, PayMethod } from "./types";

export interface Found {
  readonly amountInr: number | null;
  readonly happenedAt: string | null;
  /** True when the text gives a day but no clock time. */
  readonly dateOnly: boolean;
  readonly method: PayMethod | null;
  readonly entries: readonly { readonly kind: EntryKind; readonly value: string }[];
}

const AMOUNT = /(?:₹|\brs\.?|\binr)\s*([\d,]+(?:\.\d+)?)\s*(lakhs?|lacs?|crores?|k\b|लाख)?|([\d,]+(?:\.\d+)?)\s*(lakhs?|lacs?|crores?|rupees|rupaye|रुपये|लाख)/gi;
const PAID = /debited|paid|sent|transferred|withdrawn|spent|deducted|lost|kat|bhej|दिए|भेज|कट/i;
const BALANCE = /(?:bal(?:ance)?|limit|lmt|बकाया)\W*(?:is|:)?\W*$/i;
const REFERENCE = /(?:upi\s*(?:ref|txn|transaction)?|ref(?:erence)?|txn|transaction|utr|rrn|imps|neft)\s*(?:no\.?|number|id|#)?\s*[:#.\-]?\s*([a-z]{0,6}\d[a-z0-9]{7,21})\b/gi;
const MOBILE = /(?<!\d)(?:\+?91[\s-]?)?([6-9]\d{4}[\s-]?\d{5})(?!\d)/g;
const UPI = /(?<![\w.])[\w.-]{2,}@[a-z][a-z0-9]{1,}(?![\w.]*\.[a-z])/gi;
const ACCOUNT = /(?:a\/?c|account|acct|खाता)\s*(?:no\.?|number|:|संख्या)*\s*[:\-]?\s*(\d{9,18})\b/gi;
const IFSC = /\b[A-Z]{4}0[A-Z0-9]{6}\b/g;
const DATE = /\b(\d{1,2})[-/. ](\d{1,2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[-/., ]+(\d{4}|\d{2})\b(?:[^\d]{1,12}(\d{1,2}):(\d{2})\s*(am|pm)?)?/i;
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const UNITS: Readonly<Record<string, number>> = { l: 1e5, c: 1e7, k: 1e3, "ल": 1e5 };

function findAmount(text: string): number | null {
  let best: { value: number; rank: number } | null = null;
  for (const match of text.matchAll(AMOUNT)) {
    const unit = (match[2] ?? match[4] ?? "").toLowerCase();
    const value = Number((match[1] ?? match[3] ?? "").replace(/,/g, "")) * (/^(?:l|c|k|ल)/.test(unit) ? UNITS[unit[0] ?? ""] ?? 1 : 1);
    if (!Number.isFinite(value) || value <= 0) continue;
    const before = text.slice(Math.max(0, match.index - 25), match.index);
    const near = text.slice(Math.max(0, match.index - 40), match.index + match[0].length + 40);
    const rank = BALANCE.test(before) ? 0 : PAID.test(near) ? 2 : 1;
    if (!best || rank > best.rank) best = { value, rank };
  }
  return best && best.rank > 0 ? best.value : null;
}

function findDate(text: string, now: number): string | null {
  const match = DATE.exec(text);
  if (!match) return null;
  const month = /^\d/.test(match[2] ?? "") ? Number(match[2]) - 1 : MONTHS.indexOf((match[2] ?? "").toLowerCase());
  const day = Number(match[1]);
  const year = Number(match[3]) + ((match[3] ?? "").length === 2 ? 2000 : 0);
  const half = (match[6] ?? "").toLowerCase();
  const hour = match[4] ? (Number(match[4]) % (half ? 12 : 24)) + (half === "pm" ? 12 : 0) : 12;
  const date = new Date(year, month, day, hour, Number(match[5] ?? 0));
  const real = date.getMonth() === month && date.getDate() === day;
  if (!real) return null;
  if (date.getTime() > now) return date.getTime() - now < 864e5 ? new Date(now).toISOString() : null;
  return date.toISOString();
}

function findMethod(text: string): PayMethod | null {
  if (/\bupi\b|gpay|google pay|phonepe|paytm|bhim/i.test(text)) return "upi";
  if (/\b(?:imps|neft|rtgs)\b|net ?banking|bank transfer/i.test(text)) return "bank";
  if (/\b(?:credit|debit)?\s*card\b/i.test(text)) return "card";
  if (/bitcoin|usdt|crypto/i.test(text)) return "crypto";
  return null;
}

/** Read a bank SMS, chat or screenshot text and pull out what a complaint needs. Skips OTPs. */
export function extractDetails(text: string, now: number = Date.now()): Found {
  const entries: { kind: EntryKind; value: string }[] = [];
  const add = (kind: EntryKind, value: string): void => {
    if (!entries.some((entry) => entry.kind === kind && entry.value === value)) entries.push({ kind, value });
  };
  const references = [...text.matchAll(REFERENCE)].map((match) => match[1] ?? "");
  references.forEach((value) => add("transaction_id", value.toUpperCase()));
  for (const match of text.matchAll(ACCOUNT)) add("bank_account", match[1] ?? "");
  for (const match of text.matchAll(IFSC)) add("bank_account", `IFSC ${match[0]}`);
  for (const match of text.matchAll(UPI)) add("upi_id", match[0].toLowerCase());
  for (const match of text.matchAll(MOBILE)) {
    const digits = (match[1] ?? "").replace(/\D/g, "");
    if (!references.some((value) => value.includes(digits))) add("phone_number", digits);
  }
  for (const link of text.replace(OFFICIAL_RE, " ").match(LINK) ?? []) add("link", link.replace(/[.,)]+$/, ""));
  const happenedAt = findDate(text, now);
  return { amountInr: findAmount(text), happenedAt, dateOnly: happenedAt !== null && !DATE.exec(text)?.[4], method: findMethod(text), entries };
}
