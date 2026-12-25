import type { Text } from "./types";

export interface ScamType { readonly id: string; readonly name: Text; readonly next: Text; readonly pattern: RegExp }

/** Checked in order: the first match names the scam. "next" warns what usually comes next. */
export const SCAM_TYPES: readonly ScamType[] = [
  { id: "digital_arrest", name: { en: "Fake police or \"digital arrest\"", hi: "नकली पुलिस या \"डिजिटल अरेस्ट\"" },
    next: { en: "They will keep you on camera and ask you to move money \"for checking\".", hi: "वे आपको कैमरे पर रखेंगे और \"जाँच\" के लिए पैसे भेजने को कहेंगे।" },
    pattern: /digital\w*\s+(?:arrest|custody)|\bcbi\b|narcotics|money laundering|arrest|warrant|(?:police|cyber cell|\bed\b|trai|customs).{0,80}(?:case|skype|video|notice)|डिजिटल|गिरफ़?्तार|वारंट/iu },
  { id: "blackmail", name: { en: "Blackmail with photos or video", hi: "फ़ोटो या वीडियो से ब्लैकमेल" },
    next: { en: "Paying once brings more demands. Do not pay. Save the proof and report it.", hi: "एक बार पैसे देने पर माँग बढ़ती है। पैसे न दें। सबूत रखें और शिकायत करें।" },
    pattern: /(?:private|nude|your|edited|recorded).{0,25}(?:photos?|videos?|video call).{0,80}(?:pay|send|contacts|upload|viral)|वीडियो.{0,30}वायरल/iu },
  { id: "family", name: { en: "Someone posing as family", hi: "परिवार का सदस्य बनकर ठगी" },
    next: { en: "They will say they cannot talk. Call your relative on the old number.", hi: "वे कहेंगे कि बात नहीं कर सकते। रिश्तेदार को पुराने नंबर पर कॉल करें।" },
    pattern: /\b(?:mom|mum|dad|papa|mummy|uncle|aunty|bhaiya)\b.{0,120}(?:new number|urgent|send|transfer|bhej)|(?:son|daughter|beta|beti).{0,40}(?:caught|custody|jail|accident)|(?:बेटा|बेटी).{0,40}(?:हिरासत|पुलिस|थाने)/iu },
  { id: "job", name: { en: "Fake job or paid task", hi: "नकली नौकरी या टास्क" },
    next: { en: "A small payment to you comes first. Then they ask for bigger deposits.", hi: "पहले आपको छोटी रकम मिलती है। फिर बड़ी रकम जमा करवाते हैं।" },
    pattern: /part.?time|work from home|data entry|(?:like|rate|review).{0,30}(?:videos?|hotels?|google)|(?:job|hr|salary).{0,80}(?:telegram|whatsapp|fee|deposit|daily)|घर बैठे|ghar baithe/iu },
  { id: "investment", name: { en: "Fake investment or trading", hi: "नकली निवेश या ट्रेडिंग" },
    next: { en: "The app shows a fake profit. Withdrawal will need a \"tax\" first.", hi: "ऐप नकली मुनाफ़ा दिखाता है। निकालने से पहले \"टैक्स\" माँगेंगे।" },
    pattern: /(?:stock|trading|crypto|bitcoin|ipo|forex).{0,80}(?:profit|return|group|tips|invest)|\d+\s*%\s*(?:daily\s*)?(?:profit|return)|(?:double|दोगुना).{0,30}(?:money|paisa|पैसा)|paisa double|पैसा दोगुना/iu },
  { id: "loan", name: { en: "Fake loan or loan app threat", hi: "नकली लोन या लोन ऐप की धमकी" },
    next: { en: "A real lender does not ask for a fee in advance.", hi: "असली बैंक लोन से पहले फ़ीस नहीं माँगता।" }, pattern: /\bloan\b|लोन/iu },
  { id: "parcel", name: { en: "Fake parcel or courier", hi: "नकली पार्सल या कूरियर" },
    next: { en: "The small fee page steals your card details.", hi: "छोटी फ़ीस वाला पेज आपके कार्ड की जानकारी चुराता है।" }, pattern: /parcel|courier|package|consignment|delivery|fedex|dtdc|usps|पार्सल|कूरियर/iu },
  { id: "utility", name: { en: "Fake power, gas or SIM cut", hi: "बिजली, गैस या सिम बंद होने की झूठी धमकी" },
    next: { en: "They will send an app that lets them see your screen.", hi: "वे ऐसा ऐप भेजेंगे जिससे आपकी स्क्रीन दिखे।" }, pattern: /electric|bijli|power.{0,20}(?:cut|disconnect)|gas connection|\bsim\b|बिजली|सिम/iu },
  { id: "upi", name: { en: "UPI, QR or refund trick", hi: "UPI, QR या रिफ़ंड की चाल" },
    next: { en: "They will ask you to scan or enter a PIN. That sends your money.", hi: "वे स्कैन या पिन डालने को कहेंगे। इससे आपके पैसे चले जाते हैं।" }, pattern: /\bqr\b|upi pin|cashback|by mistake|refund|क्यूआर/iu },
  { id: "lottery", name: { en: "Fake prize or lottery", hi: "नकली इनाम या लॉटरी" },
    next: { en: "They will ask for tax or a fee before the prize.", hi: "वे इनाम से पहले टैक्स या फ़ीस माँगेंगे।" }, pattern: /lottery|lucky draw|\bkbc\b|\bprize\b|you(?:'ve| have)? won|jeeta|लॉटरी|इनाम/iu },
  { id: "bank", name: { en: "Fake bank or KYC message", hi: "नकली बैंक या KYC संदेश" },
    next: { en: "They want your OTP, PIN or a login on a copied page.", hi: "वे आपका OTP, पिन या नकली पेज पर लॉगिन चाहते हैं।" }, pattern: /\bkyc\b|\bbank\b|account|\bcard\b|\botp\b|net ?banking|paytm|खाता|केवाईसी/iu },
  { id: "government", name: { en: "Fake government notice or scheme", hi: "नकली सरकारी नोटिस या योजना" },
    next: { en: "They want your Aadhaar, an OTP or an app install.", hi: "वे आपका आधार, OTP या ऐप इंस्टॉल चाहते हैं।" }, pattern: /challan|income tax|aadhaar|yojana|kisan|\bpan\b|योजना|आधार/iu },
];

export function findScamType(text: string): ScamType | null {
  return SCAM_TYPES.find((type) => type.pattern.test(text)) ?? null;
}
