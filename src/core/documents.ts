import { KIND_LABELS, METHOD_LABELS } from "./labels";
import type { CaseEntry, Documents, Incident, Lang, Person, Text } from "./types";

export interface CaseFacts {
  readonly incident: Incident; readonly incidentAt: string; readonly dateOnly: boolean; readonly entries: readonly CaseEntry[];
  readonly person: Person; readonly scam: Text | null;
}

export function writeDocuments(facts: CaseFacts, lang: Lang): Documents {
  return lang === "hi" ? hindi(facts) : english(facts);
}

function shared({ incident, incidentAt, dateOnly, entries, scam }: CaseFacts, lang: Lang) {
  const paid = incident.method !== "nothing_paid";
  const list = (kinds?: readonly string[]): string[] => entries.filter((entry) => !kinds || kinds.includes(entry.kind))
    .map((entry) => `- ${KIND_LABELS[entry.kind][lang]}: ${entry.value}`);
  return { paid, list, scam: scam?.[lang] ?? null, method: METHOD_LABELS[incident.method][lang],
    amount: `₹${incident.amountInr.toLocaleString("en-IN")}`,
    when: new Date(incidentAt).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", dateOnly ? { dateStyle: "long" } : { dateStyle: "long", timeStyle: "short" }) };
}

const MONEY_KINDS = ["transaction_id", "upi_id", "bank_account", "acknowledgement"];

function english(facts: CaseFacts): Documents {
  const { paid, list, scam, method, amount, when } = shared(facts, "en");
  const { person, incident } = facts;
  const sign = [`Name: ${person.name || "[your name]"}`, `Phone: ${person.phone || "[your number]"}`, `Address: ${person.address || "[your address]"}`];
  const all = list();
  const money = list(MONEY_KINDS);
  const access = incident.sharedAccess ? "I also shared an OTP, a password or my screen with them." : null;
  return {
    complaint: join(["To: The Cyber Crime Cell", "", "Subject: Complaint about online fraud", "", "Sir/Madam,", "",
      paid ? `I was cheated online on or around ${when}. I paid ${amount} (${method}).` : `Someone tried to cheat me online on or around ${when}. I did not pay anything.`,
      scam && `Type of fraud: ${scam}.`, access, "", "Details:", ...(all.length ? all : ["- [Add details]"]), "",
      paid ? "Please act to stop this money and register my complaint. I have kept the messages, call log and payment proof." : "Please register my complaint. I have kept the messages and call log.", "", ...sign]),
    bank_letter: paid ? join([`To: The Branch Manager, ${person.bank || "[your bank]"}`, "", `Subject: Fraud payment of ${amount} on ${when}`, "", "Sir/Madam,", "",
      `A payment of ${amount} (${method}) left my account on or around ${when} because of fraud. Please:`,
      "1. Record this as a fraud dispute and give me a complaint number.", "2. Contact the receiving bank and ask it to hold the money.", "3. Block any card, UPI ID or login that is at risk.", "4. Reply to me in writing with the result.", "",
      access, "Payment details:", ...(money.length ? money : ["- [Add the transaction ID]"]), "", ...sign, "Account number: [write by hand]"])
      : "No money was paid, so a bank letter is not needed. If you shared an OTP, a password or your screen, call your bank now and ask them to block access.",
    call_script: join([paid ? "\"I have been cheated online and I want to stop the money.\"" : "\"Someone tried to cheat me online. I did not pay.\"", "",
      `My name is ${person.name || "[your name]"}. My number is ${person.phone || "[your number]"}.`, paid ? `I paid ${amount} by ${method}, on or around ${when}.` : null,
      person.bank && `My bank is ${person.bank}.`, ...money, "", "Before you hang up, ask: \"What is my acknowledgement number?\" Write it down.", "Never give an OTP or PIN, even on this call."]),
    family_alert: join([`Please be careful. ${scam ? `I got a scam: ${scam.toLowerCase()}.` : "I got a scam call or message."}`, "",
      "Police never arrest anyone on a video call. Nobody needs your OTP, PIN or a \"safe account\" transfer.", "If you get such a call, hang up and phone me first. If money has gone, call 1930 at once."]),
  };
}

function hindi(facts: CaseFacts): Documents {
  const { paid, list, scam, method, amount, when } = shared(facts, "hi");
  const { person, incident } = facts;
  const sign = [`नाम: ${person.name || "[आपका नाम]"}`, `फ़ोन: ${person.phone || "[आपका नंबर]"}`, `पता: ${person.address || "[आपका पता]"}`];
  const all = list();
  const money = list(MONEY_KINDS);
  const access = incident.sharedAccess ? "मैंने उनके साथ OTP, पासवर्ड या अपनी स्क्रीन भी शेयर की थी।" : null;
  return {
    complaint: join(["सेवा में, साइबर अपराध प्रकोष्ठ", "", "विषय: ऑनलाइन ठगी की शिकायत", "", "महोदय/महोदया,", "",
      paid ? `लगभग ${when} को मेरे साथ ऑनलाइन ठगी हुई। मैंने ${amount} का भुगतान किया (${method})।` : `लगभग ${when} को मेरे साथ ऑनलाइन ठगी की कोशिश हुई। मैंने कोई पैसा नहीं दिया।`,
      scam && `ठगी का प्रकार: ${scam}।`, access, "", "विवरण:", ...(all.length ? all : ["- [विवरण जोड़ें]"]), "",
      paid ? "कृपया यह राशि रोकने की कार्रवाई करें और मेरी शिकायत दर्ज करें। संदेश, कॉल लॉग और भुगतान का सबूत मेरे पास है।" : "कृपया मेरी शिकायत दर्ज करें। संदेश और कॉल लॉग मेरे पास हैं।", "", ...sign]),
    bank_letter: paid ? join([`सेवा में, शाखा प्रबंधक, ${person.bank || "[आपका बैंक]"}`, "", `विषय: ${when} को ${amount} का फ़्रॉड भुगतान`, "", "महोदय/महोदया,", "",
      `लगभग ${when} को ठगी के कारण मेरे खाते से ${amount} (${method}) गए। कृपया:`,
      "1. इसे फ़्रॉड विवाद के रूप में दर्ज करें और शिकायत नंबर दें।", "2. पाने वाले बैंक से संपर्क कर राशि रोकने को कहें।", "3. जोखिम वाले कार्ड, UPI ID या लॉगिन को ब्लॉक करें।", "4. नतीजा मुझे लिखित में दें।", "",
      access, "भुगतान का विवरण:", ...(money.length ? money : ["- [ट्रांज़ैक्शन ID जोड़ें]"]), "", ...sign, "खाता नंबर: [हाथ से लिखें]"])
      : "पैसे नहीं गए, इसलिए बैंक को पत्र की ज़रूरत नहीं। अगर OTP, पासवर्ड या स्क्रीन शेयर की है, तो अभी बैंक को कॉल करके पहुँच बंद करवाएँ।",
    call_script: join([paid ? "\"मेरे साथ ऑनलाइन ठगी हुई है, मुझे पैसे रुकवाने हैं।\"" : "\"मेरे साथ ऑनलाइन ठगी की कोशिश हुई। मैंने पैसे नहीं दिए।\"", "",
      `मेरा नाम ${person.name || "[आपका नाम]"} है। मेरा नंबर ${person.phone || "[आपका नंबर]"} है।`, paid ? `मैंने लगभग ${when} को ${method} से ${amount} दिए।` : null,
      person.bank && `मेरा बैंक ${person.bank} है।`, ...money, "", "फ़ोन रखने से पहले पूछें: \"मेरा पावती नंबर क्या है?\" उसे लिख लें।", "इस कॉल पर भी OTP या पिन न बताएँ।"]),
    family_alert: join([`कृपया सावधान रहें। ${scam ? `मेरे साथ यह ठगी हुई: ${scam}।` : "मुझे ठगी वाली कॉल या संदेश आया।"}`, "",
      "पुलिस वीडियो कॉल पर किसी को गिरफ्तार नहीं करती। किसी को OTP, पिन या \"सुरक्षित खाते\" में पैसे न दें।", "ऐसी कॉल आए तो काट दें और पहले मुझे फ़ोन करें। पैसे चले गए हों तो तुरंत 1930 पर कॉल करें।"]),
  };
}

/** Drop missing lines, and never leave two blank lines together. */
function join(lines: readonly (string | null | false)[]): string {
  return lines.filter((line): line is string => typeof line === "string").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
