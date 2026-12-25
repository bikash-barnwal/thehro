// Reads that depend on no visitor's data. The page and the bridge both register them.
import { CLAIMS, CONTACTS, DISCLAIMER, MAX_MESSAGE, checkMessage, readPaymentLink } from "./assets/core.js";

const NO_INPUT = { type: "object", properties: {}, additionalProperties: false };

export const messageInput = {
  type: "object",
  additionalProperties: false,
  required: ["message"],
  properties: {
    message: { type: "string", minLength: 1, maxLength: MAX_MESSAGE, description: "The exact text the person received, in any language." },
  },
};

export function describeCheck(check) {
  return {
    ok: true,
    verdict: check.verdict,
    headline: check.headline,
    scamType: check.type && { name: check.type.name, usuallyNext: check.type.next },
    signs: check.flags.map((flag) => ({ reason: flag.reason, quote: flag.quote })),
    limits: "Fixed rules and a small on-site model decide this verdict. It can be wrong. No signs found does not prove a message is safe.",
  };
}

export const CHECK_DESCRIPTION = "Check a message for scam signs with this site's own rules and trained model (English, Hindi and Hinglish). Returns verdict stop, careful or no_signs, the likely scam type, and a quote behind each sign.";

export function checkAction() {
  return {
    name: "check_message",
    description: CHECK_DESCRIPTION,
    effect: "read",
    inputSchema: messageInput,
    execute: (args) => describeCheck(checkMessage(args.message)),
  };
}

export function claimsAction() {
  return {
    name: "get_caller_claims",
    description: "Read what scam callers in India often say (digital arrest, parcel, safe account, KYC, child in custody and others), what is true, and a sentence to say back, in English and Hindi.",
    effect: "read",
    inputSchema: NO_INPUT,
    execute: () => ({ ok: true, claims: CLAIMS }),
  };
}

export function contactsAction() {
  return {
    name: "get_help_contacts",
    description: "Read who to contact in India after a scam or a suspicious call, with phone numbers, links and when to use each.",
    effect: "read",
    inputSchema: NO_INPUT,
    execute: () => ({ ok: true, contacts: CONTACTS, disclaimer: DISCLAIMER, page: new URL("./", import.meta.url).href }),
  };
}

export function paymentLinkAction() {
  return {
    name: "explain_payment_link",
    description: "Explain a UPI payment link, or the text inside a payment QR code: who gets the money and how much. Use it when someone says a QR or link will bring them money.",
    effect: "read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["link"],
      properties: { link: { type: "string", minLength: 1, maxLength: 2000, description: "The full link, starting with upi:// or a UPI app's own prefix." } },
    },
    execute: (args) => {
      const link = readPaymentLink(args.link);
      return link ? { ok: true, ...link } : { ok: false, reason: "That is not a UPI payment link." };
    },
  };
}
