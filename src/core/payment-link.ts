import type { Text } from "./types";

export interface PaymentLink { readonly payee: string; readonly name: string | null; readonly amountInr: number | null; readonly collects: boolean; readonly meaning: Text }

/** Explain a UPI link or the text inside a QR code. Returns null when it is not a payment. */
export function readPaymentLink(raw: string): PaymentLink | null {
  const link = /(?:upi|gpay|phonepe|paytmmp|tez|bhim):\/\/\S+/i.exec(raw)?.[0];
  if (!link) return null;
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(link.slice(link.indexOf("?") + 1));
  } catch {
    return null;
  }
  const payee = params.get("pa")?.slice(0, 100);
  if (!payee) return null;
  const amount = Number(params.get("am"));
  const amountInr = Number.isFinite(amount) && amount > 0 ? amount : null;
  const name = params.get("pn")?.slice(0, 80) || null;
  const mandate = /\/\/mandate/i.test(link);
  const sum = amountInr ? `₹${amountInr.toLocaleString("en-IN")}` : null;
  return { payee, name, amountInr, collects: mandate, meaning: {
    en: `This ${mandate ? "sets up repeated payments" : `sends ${sum ?? "money"}`} from you to ${payee}. It cannot bring money to you. The name shown can be typed by anyone.`,
    hi: `इससे ${mandate ? "आपके खाते से बार-बार पैसे" : `आपके ${sum ?? "पैसे"}`} ${payee} को जाएँगे। इससे आपको पैसे नहीं मिल सकते। दिखने वाला नाम कोई भी लिख सकता है।` } };
}
