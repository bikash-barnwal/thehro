import type { Incident, PayMethod, PlanStep } from "./types";

const HANG_UP: PlanStep = { id: "hang_up",
  title: { en: "End the call now", hi: "अभी कॉल काटें" },
  detail: { en: "You do not need their permission. Switch on flight mode if they keep calling, then use another phone.", hi: "उनकी अनुमति की ज़रूरत नहीं। वे बार-बार कॉल करें तो फ़्लाइट मोड चालू करें और दूसरे फ़ोन का इस्तेमाल करें।" } };
const CUT_ACCESS: PlanStep = { id: "cut_access",
  title: { en: "Cut off their access", hi: "उनकी पहुँच बंद करें" },
  detail: { en: "Turn off the internet and remove any app they made you install. From a different phone, change your bank passwords and UPI PIN.", hi: "इंटरनेट बंद करें और उनका डलवाया हुआ ऐप हटाएँ। दूसरे फ़ोन से बैंक पासवर्ड और UPI पिन बदलें।" } };
const CALL_1930: PlanStep = { id: "call_1930",
  title: { en: "Call 1930", hi: "1930 पर कॉल करें" },
  detail: { en: "Say: \"I have been cheated online and I want to stop the money.\" Keep the transaction ID, amount, date and time ready. If it is busy, keep trying and go on with the next step.", hi: "कहें: \"मेरे साथ ऑनलाइन ठगी हुई है, मुझे पैसे रुकवाने हैं।\" ट्रांज़ैक्शन ID, रकम, तारीख और समय तैयार रखें। व्यस्त हो तो कोशिश करते रहें और अगला कदम भी उठाएँ।" },
  link: { label: "Call 1930", href: "tel:1930" } };
const PORTAL: PlanStep = { id: "portal",
  title: { en: "File the written complaint", hi: "लिखित शिकायत दर्ज करें" },
  detail: { en: "Use the draft from this page. Save the acknowledgement number.", hi: "इस पेज का मसौदा इस्तेमाल करें। पावती नंबर संभालकर रखें।" },
  link: { label: "cybercrime.gov.in", href: "https://cybercrime.gov.in" } };
const EVIDENCE: PlanStep = { id: "evidence",
  title: { en: "Keep the proof", hi: "सबूत संभालें" },
  detail: { en: "Do not delete chats or call logs. Take screenshots of the number, the messages and the payment.", hi: "चैट या कॉल लॉग न मिटाएँ। नंबर, संदेश और भुगतान के स्क्रीनशॉट लें।" } };
const SECOND_SCAM: PlanStep = { id: "second_scam",
  title: { en: "Expect a second scam", hi: "दूसरी ठगी से बचें" },
  detail: { en: "Someone may offer to get your money back for a fee. That is another scam.", hi: "कोई फ़ीस लेकर पैसे वापस दिलाने की बात कह सकता है। यह भी ठगी है।" } };
const CHAKSHU: PlanStep = { id: "chakshu",
  title: { en: "Report the number", hi: "नंबर की सूचना दें" },
  detail: { en: "No money was lost, so report the call or message on Chakshu to help protect others.", hi: "पैसे नहीं गए, इसलिए दूसरों को बचाने के लिए चक्षु पर कॉल या संदेश की सूचना दें।" },
  link: { label: "sancharsaathi.gov.in", href: "https://sancharsaathi.gov.in" } };
const TELL_SOMEONE: PlanStep = { id: "tell_someone",
  title: { en: "Tell one person you trust", hi: "किसी एक भरोसेमंद को बताएँ" },
  detail: { en: "This happens to careful people too. You should not have to handle it alone.", hi: "यह सावधान लोगों के साथ भी होता है। आपको इसे अकेले नहीं झेलना चाहिए।" } };

const METHOD_STEPS: Readonly<Record<Exclude<PayMethod, "nothing_paid">, PlanStep>> = {
  upi: { id: "method_upi", title: { en: "Report it in your UPI app and to your bank", hi: "UPI ऐप और बैंक में शिकायत करें" },
    detail: { en: "Open the payment, choose the help or dispute option, and call the number on your bank card or passbook.", hi: "भुगतान खोलें, मदद या विवाद का विकल्प चुनें, और बैंक कार्ड या पासबुक पर लिखे नंबर पर कॉल करें।" } },
  bank: { id: "method_bank", title: { en: "Call your bank's fraud line", hi: "बैंक की फ़्रॉड लाइन पर कॉल करें" },
    detail: { en: "Ask them to flag the transfer as fraud and contact the receiving bank. Note the complaint number.", hi: "ट्रांसफ़र को फ़्रॉड दर्ज करने और पाने वाले बैंक से संपर्क करने को कहें। शिकायत नंबर लिख लें।" } },
  card: { id: "method_card", title: { en: "Block the card", hi: "कार्ड ब्लॉक करें" },
    detail: { en: "Block it in your bank app or by phone, then ask to dispute the payment.", hi: "बैंक ऐप या फ़ोन से कार्ड ब्लॉक करें, फिर भुगतान पर विवाद दर्ज करने को कहें।" } },
  cash: { id: "method_cash", title: { en: "Go to the nearest police station", hi: "नज़दीकी थाने जाएँ" },
    detail: { en: "Write down where and when you handed it over, and what the person looked like.", hi: "लिखें कि पैसे कहाँ और कब दिए, और वह व्यक्ति कैसा दिखता था।" } },
  crypto: { id: "method_crypto", title: { en: "Report it to the exchange", hi: "एक्सचेंज को सूचना दें" },
    detail: { en: "Give them the wallet address and transaction hash, and ask them to flag it.", hi: "वॉलेट पता और ट्रांज़ैक्शन हैश दें, और उसे चिह्नित करने को कहें।" } },
  gift_card: { id: "method_gift_card", title: { en: "Contact the gift card company", hi: "गिफ़्ट कार्ड कंपनी से संपर्क करें" },
    detail: { en: "Ask them to freeze any balance left. Keep the card and the receipt.", hi: "बचा हुआ बैलेंस रोकने को कहें। कार्ड और रसीद संभालकर रखें।" } },
};

export function buildPlan(incident: Incident): readonly PlanStep[] {
  const steps: PlanStep[] = [];
  if (incident.onCall) steps.push(HANG_UP);
  if (incident.sharedAccess) steps.push(CUT_ACCESS);
  if (incident.method === "nothing_paid") return [...steps, TELL_SOMEONE, EVIDENCE, CHAKSHU];
  return [...steps, CALL_1930, METHOD_STEPS[incident.method], EVIDENCE, PORTAL, TELL_SOMEONE, SECOND_SCAM];
}
