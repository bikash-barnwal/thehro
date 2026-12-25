import { OFFICIAL_RE, scoreMessage } from "./model";
import { findScamType } from "./scam-types";
import type { Flag, MessageCheck, Text, Verdict } from "./types";

interface Rule { readonly id: string; readonly weight: number; readonly pattern: RegExp; readonly reason: Text }

const RULES: readonly Rule[] = [
  { id: "digital_arrest", weight: 6, pattern: /digital(?:ly)?\s+arrest(?:ed)?|house arrest on (?:video|camera)|डिजिटल\s*(?:अरेस्ट|गिरफ़?्तार\S*)/i,
    reason: { en: "It talks about a \"digital arrest\". Police do not arrest people by phone or video.", hi: "इसमें \"डिजिटल अरेस्ट\" की बात है। पुलिस फ़ोन या वीडियो पर गिरफ्तार नहीं करती।" } },
  { id: "authority_threat", weight: 3, pattern: /(?:arrest|non.?bailable) warrant|(?:fir|case|complaint)\s+(?:has been |is |was )?(?:registered|filed|lodged)\s+against|money laundering|गिरफ़?्तारी\s*वारंट|मनी\s*लॉन्ड्रिंग/i,
    reason: { en: "It threatens you with police or a court case.", hi: "यह पुलिस या मुकदमे की धमकी देता है।" } },
  { id: "safe_account", weight: 6, pattern: /(?:safe|secret|rbi|supervision|verification)\s+(?:bank\s+)?account.{0,40}(?:transfer|verif|deposit|send)|(?:transfer|deposit|send|move).{0,50}(?:safe|secret|rbi|supervision|verification)\s+(?:bank\s+)?account|सुरक्षित\s*(?:सरकारी\s*)?खाते/i,
    reason: { en: "It asks you to move money to a \"safe\" account. No such account exists.", hi: "यह पैसे \"सुरक्षित\" खाते में भेजने को कहता है। ऐसा कोई खाता नहीं होता।" } },
  { id: "secrecy", weight: 4, pattern: /(?:do not|don'?t|never)\s+(?:tell|inform|disconnect|hang up|cut)\b(?!.{0,15}\b(?:otp|pin|cvv|password))|kisi ko (?:mat|na) bata\S*|किसी को (?:मत|ना|न) बता\S*/i,
    reason: { en: "It tells you to keep this secret or stay on the line.", hi: "यह बात छिपाने या कॉल पर बने रहने को कहता है।" } },
  { id: "asks_code", weight: 5, pattern: /(?:share|send|tell|give|provide|forward|enter)\s+(?:me |us |the |your |this )*(?:\w+\s+)?(?:otp|upi pin|pin|cvv|password)\b|(?:otp|pin|cvv)\s*(?:bhej\S*|bata\S*|share kar\S*)|(?:ओटीपी|OTP|पिन)\s*(?:भेज|बता)\S*/i,
    reason: { en: "It asks for an OTP, PIN or password.", hi: "यह OTP, पिन या पासवर्ड माँगता है।" } },
  { id: "block_deadline", weight: 3, pattern: /(?:account|sim|card|kyc|electricity|power|number|connection|खाता|सिम|बिजली).{0,50}(?:block(?:ed)?|suspend(?:ed)?|deactivat\w*|disconnect\w*|cut|expire[ds]?|बंद)|band ho ja\w*/i,
    reason: { en: "It says a service will stop, to make you hurry.", hi: "यह सेवा बंद होने की बात कहकर जल्दी करवाता है।" } },
  { id: "remote_app", weight: 5, pattern: /any\s?desk|team\s?viewer|quick\s?support|rust\s?desk|\.apk\b|screen\s?shar\w*|स्क्रीन\s*शेयर/i,
    reason: { en: "It wants an app or screen sharing that lets someone control your phone.", hi: "यह ऐसा ऐप या स्क्रीन शेयर चाहता है जिससे कोई आपका फ़ोन चला सके।" } },
  { id: "parcel", weight: 3, pattern: /(?:parcel|courier|package|consignment|पार्सल).{0,80}(?:drugs?|mdma|narcotic\w*|illegal|customs?|passports?|ड्रग्स)/i,
    reason: { en: "It uses the \"illegal parcel\" story.", hi: "इसमें \"अवैध पार्सल\" वाली कहानी है।" } },
  { id: "easy_money", weight: 4, pattern: /(?:guaranteed|assured|daily|fixed)\s+(?:returns?|profits?|income)|(?:lottery|lucky draw|kbc).{0,40}(?:won|winner|prize)|(?:won|winner).{0,40}(?:lottery|lucky draw|kbc)|(?:like|rate|review)\s+(?:youtube|google|hotels?|videos?).{0,60}(?:earn|paid|₹|rs)/i,
    reason: { en: "It promises easy or guaranteed money.", hi: "यह आसान या पक्की कमाई का वादा करता है।" } },
  { id: "advance_fee", weight: 4, pattern: /(?:pay|deposit|send|transfer)\s+(?:a |the |just |only )*(?:(?:rs\.?|₹|inr)\s*[\d,]+\s*)?(?:as |for )?(?:a |the )*(?:registration|processing|security|refundable|clearance|release|customs)\s*(?:fee|deposit|charges?|amount)?/i,
    reason: { en: "It wants a fee before you get something.", hi: "यह कुछ देने से पहले फ़ीस माँगता है।" } },
  { id: "pin_to_receive", weight: 6, pattern: /(?:scan|enter|approve).{0,40}(?:qr|pin|request).{0,40}(?:receive|refund|credit|cashback)|(?:receive|refund|cashback).{0,40}(?:scan|enter).{0,25}(?:qr|pin)/i,
    reason: { en: "It wants a scan or PIN to give you money. A PIN only sends money.", hi: "यह पैसे देने के लिए स्कैन या पिन माँगता है। पिन से पैसे सिर्फ़ जाते हैं।" } },
  { id: "family_new_number", weight: 5, pattern: /(?:mom|mum|dad|papa|mummy|uncle|aunty|bhaiya).{0,80}(?:new number|naya number|phone (?:broke|lost|kharab)).{0,120}(?:send|transfer|pay|need|bhej)/i,
    reason: { en: "It claims to be family on a new number and asks for money.", hi: "यह नए नंबर से परिवार का सदस्य बनकर पैसे माँगता है।" } },
  { id: "blackmail", weight: 6, pattern: /(?:private|nude|recorded|edited|your)\s+(?:\w+\s+){0,2}(?:photos?|videos?|video call).{0,80}(?:pay|send|upload|contacts|viral)|वीडियो.{0,20}वायरल/i,
    reason: { en: "It threatens to share photos or videos unless you pay.", hi: "यह फ़ोटो या वीडियो फैलाने की धमकी देकर पैसे माँगता है।" } },
  { id: "relative_in_custody", weight: 6, pattern: /(?:son|daughter|beta|beti|husband|brother).{0,60}(?:caught|custody|jail|arrest\w*|accident).{0,80}(?:send|pay|transfer|settle|bhej|rs|₹|lakh)|(?:बेटा|बेटी).{0,40}(?:हिरासत|थाने).{0,60}(?:भेज|पैसे|₹)/i,
    reason: { en: "It says a relative is in trouble and money will fix it.", hi: "यह कहता है कि रिश्तेदार मुसीबत में है और पैसे से छूट जाएगा।" } },
  { id: "task_job", weight: 4, pattern: /(?:part.?time|work from home|ghar baithe|घर बैठे).{0,100}(?:earn|daily|per day|roz|रोज|kama|₹|rs)/i,
    reason: { en: "It offers easy pay for simple work from home.", hi: "यह घर बैठे आसान काम के बदले कमाई का लालच देता है।" } },
  { id: "big_profit", weight: 5, pattern: /\b\d{2,4}\s*%\s*(?:\w+\s+)?(?:profits?|returns?)|paisa double|money double|double your money|पैसा दोगुना/i,
    reason: { en: "It promises a very high profit.", hi: "यह बहुत ज़्यादा मुनाफ़े का वादा करता है।" } },
  { id: "prize", weight: 4, pattern: /(?:जीत\S*|मिल\S*).{0,30}(?:लॉटरी|इनाम)|(?:लॉटरी|इनाम).{0,30}(?:जीत|मिल)\S*|lottery.{0,30}(?:jeet\w*|mil\w*)/i,
    reason: { en: "It says you won something you did not enter.", hi: "यह ऐसे इनाम की बात करता है जिसमें आपने भाग नहीं लिया।" } },
];

// "Never share your OTP" is what real banks write, so it must not count as asking.
const SAFETY_ADVICE = /(?:do not|don'?t|never|please avoid|mat|na)\s+(?:ever\s+)?(?:share|send|tell|give|provide|disclose|forward|enter)[^.!?\n।]*/gi;
// A warning about scams ("digital arrest is a scam") names the trick without playing it.
const PUBLIC_WARNING = /[^.!?\n।]*(?:is a scam|beware of|be aware of|stay alert|never (?:arrests?|asks?|calls?))[^.!?\n।]*/gi;
export const LINK = /(?:https?:\/\/|www\.)[^\s<>"']+|\b(?:[a-z0-9-]+\.)+(?:com|in|net|org|info|xyz|top|online|site|club|shop|live|app|link|ly|me|cc|co)\b(?:\/[^\s<>"']*)?/gi;
const SHORTENERS = /^(?:bit\.ly|tinyurl\.com|t\.ly|cutt\.ly|is\.gd|rb\.gy|goo\.gl|shorturl\.at)$/;
const OFFICIAL = /(?:^|\.)(?:gov\.in|nic\.in|bank\.in|sbi)$/;
const POSES_AS_OFFICIAL = /(?:sbi|hdfc|icici|axis|pnb|kotak|rbi|bank|kyc|police|cbi|customs|incometax|uidai|aadhaar|trai|echallan|parivahan|cybercrime)/;

function hostOf(link: string): string | null {
  try {
    return new URL(/^https?:/i.test(link) ? link : `https://${link}`).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

function checkLink(link: string): Flag | null {
  const host = hostOf(link);
  if (!host || OFFICIAL.test(host)) return null;
  if (SHORTENERS.test(host)) {
    return { id: "short_link", weight: 2, quote: host, reason: { en: "A short link hides where it goes.", hi: "छोटा लिंक असली पता छिपाता है।" } };
  }
  if (/^\d+(?:\.\d+){3}$/.test(host)) {
    return { id: "ip_link", weight: 4, quote: host, reason: { en: "The link is a bare number, not a named website.", hi: "लिंक में वेबसाइट का नाम नहीं, सिर्फ़ नंबर है।" } };
  }
  if (!POSES_AS_OFFICIAL.test(host)) return null;
  return { id: "lookalike_link", weight: 3, quote: host, reason: {
    en: "The link uses a bank or government name, but it does not end in .bank.in or .gov.in. Open the real app instead.",
    hi: "लिंक में बैंक या सरकार का नाम है, पर अंत में .bank.in या .gov.in नहीं है। असली ऐप खोलें।" } };
}

/** Model scores that decide the verdict. Picked on validation messages, never on test ones. */
const MODEL_CAREFUL = 0;
const MODEL_STOP = 2;
const MODEL_NO_ASK = 0.5;

/** Hide numbers and IDs, keeping the last few characters, before any text can reach an AI provider. */
export function redact(text: string): string {
  return text
    .replace(/[\w.+-]{2,}@[a-z][\w.-]*/gi, (id) => `[id @${id.split("@")[1] ?? ""}]`)
    .replace(/\+?\d(?:[\s-]?\d){5,}/g, (digits) => `[number ending ${digits.replace(/\D/g, "").slice(-3)}]`);
}

const HEADLINES: Readonly<Record<Verdict, Text>> = {
  stop: { en: "Stop. This looks like a scam.", hi: "रुकिए। यह ठगी लगती है।" },
  careful: { en: "Be careful. Check before you act.", hi: "सावधान। कुछ करने से पहले जाँचें।" },
  no_signs: { en: "No scam signs found. That does not prove it is safe.", hi: "ठगी का कोई जाना-पहचाना संकेत नहीं मिला। इससे यह सुरक्षित साबित नहीं होता।" },
};

export const MAX_MESSAGE = 4000;

export function checkMessage(raw: string): MessageCheck {
  const text = raw.normalize("NFC").slice(0, MAX_MESSAGE);
  const warned = text.replace(PUBLIC_WARNING, " ");
  const claims = warned.replace(SAFETY_ADVICE, " ");
  const flags: Flag[] = [];
  for (const rule of RULES) {
    // Secrecy is itself a "do not ..." sentence, so it reads the full text.
    const match = rule.pattern.exec(rule.id === "secrecy" ? warned : claims);
    if (match) flags.push({ id: rule.id, weight: rule.weight, reason: rule.reason, quote: redact(match[0].trim()).slice(0, 120) });
  }
  const seen = new Set<string>();
  for (const link of text.match(LINK) ?? []) {
    const flag = checkLink(link);
    if (!flag || seen.has(flag.quote)) continue;
    seen.add(flag.quote);
    flags.push(flag);
  }
  flags.sort((a, b) => b.weight - a.weight);
  const ruleScore = flags.reduce((sum, flag) => sum + flag.weight, 0);
  const model = scoreMessage(text);
  const looksReported = model.score > MODEL_CAREFUL;
  const verdict = decide(ruleScore, model.score, whatItAsks(text), text);
  if (looksReported && verdict !== "no_signs") flags.push({ id: "wording", weight: 0, quote: redact(model.words.join(", ")), reason: WORDING });
  return { verdict, headline: HEADLINES[verdict], flags, type: verdict === "no_signs" ? null : typeOf(text), redacted: redact(text) };
}

const WORDING: Text = {
  en: "The wording is close to messages people have reported as scams. Words that stood out:",
  hi: "इसकी भाषा उन संदेशों जैसी है जिन्हें लोगों ने ठगी बताया है। ध्यान खींचने वाले शब्द:" };

// A scam needs you to do something: open a link, call a number, or send money or a code.
const PHONE = /\+?[0-9](?:[\s-]?[0-9]){9,12}/;
const ASK = /\b(?:click|tap|open|visit|call|contact|reply|text|whatsapp|telegram|join|register|update|verify|confirm|claim|pay|send|transfer|deposit|share|download|install|press|scan|invest|login|log in|submit|apply|bhej\w*|kar(?:ein|o|iye)|dab\w*)\b|भेज|कॉल|करें|जमा|डाल|संपर्क|दबा/iu;

// A receipt or a status update ("payment received") that asks for nothing cannot take your money.
const REPORTS = /\b(?:successful(?:ly)?|credited|debited|deducted|spent|received|processed|delivered|shipped|dispatched|confirmed|completed?|approved|renewed|updated|balance|due on|statement|otp is|is your otp|out for delivery|scheduled|safal|jama|kate|kat gaye|prapt)\b|जमा|सफल|प्राप्त|कटे|भुगतान|डिलीवर/iu;

type Ask = "something" | "official_only" | "nothing";

function whatItAsks(text: string): Ask {
  const rest = text.replace(OFFICIAL_RE, " ");
  const official = rest !== text;
  if ((rest.match(LINK) ?? []).length > 0 || PHONE.test(rest)) return "something";
  if (official) return "official_only";
  return ASK.test(rest) ? "something" : "nothing";
}

function decide(ruleScore: number, modelScore: number, ask: Ask, text: string): Verdict {
  if (ruleScore >= 5) return "stop";
  if (ruleScore === 0 && ask === "official_only") return "no_signs";
  if (ruleScore === 0 && ask === "nothing" && REPORTS.test(text)) return "no_signs";
  if (ruleScore === 0 && ask === "nothing") return modelScore > MODEL_NO_ASK ? "careful" : "no_signs";
  if (modelScore > MODEL_STOP) return "stop";
  if (modelScore > MODEL_CAREFUL && ruleScore >= 2) return "stop";
  return modelScore > MODEL_CAREFUL || ruleScore > 0 ? "careful" : "no_signs";
}

function typeOf(text: string): MessageCheck["type"] {
  const type = findScamType(text);
  return type && { id: type.id, name: type.name, next: type.next };
}
