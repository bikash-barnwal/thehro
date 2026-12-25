import type { Text } from "./types";

/** Things scam callers say, what is true, and a sentence to say back. */
export interface Claim { readonly id: string; readonly heard: Text; readonly truth: Text; readonly say: Text }

export const CLAIMS: readonly Claim[] = [
  { id: "digital_arrest",
    heard: { en: "You are under digital arrest", hi: "आप डिजिटल अरेस्ट में हैं" },
    truth: { en: "Police do not arrest anyone over a video call. Hanging up is not a crime.", hi: "पुलिस वीडियो कॉल पर किसी को गिरफ्तार नहीं करती। फ़ोन काटना अपराध नहीं है।" },
    say: { en: "I will come to the police station myself. I am ending this call.", hi: "मैं खुद थाने आऊँगा/आऊँगी। मैं यह कॉल काट रहा/रही हूँ।" } },
  { id: "parcel_drugs",
    heard: { en: "Drugs were found in your parcel", hi: "आपके पार्सल में ड्रग्स मिले हैं" },
    truth: { en: "A courier company cannot transfer your call to the police or customs. That transfer is part of the act.", hi: "कूरियर कंपनी आपकी कॉल पुलिस या कस्टम को ट्रांसफ़र नहीं कर सकती। यह नाटक का हिस्सा है।" },
    say: { en: "Send me a written notice. I will check with the courier company on its own number.", hi: "मुझे लिखित नोटिस भेजिए। मैं कूरियर कंपनी के असली नंबर पर पूछूँगा/पूछूँगी।" } },
  { id: "safe_account",
    heard: { en: "Move your money to a safe account for checking", hi: "जाँच के लिए पैसे सुरक्षित खाते में भेजें" },
    truth: { en: "There is no such account. Any money you send goes to the scammer.", hi: "ऐसा कोई खाता नहीं होता। भेजा हुआ पैसा सीधे ठग को जाता है।" },
    say: { en: "I do not transfer money on calls. Goodbye.", hi: "मैं कॉल पर पैसे ट्रांसफ़र नहीं करता/करती। नमस्ते।" } },
  { id: "keep_secret",
    heard: { en: "Do not tell your family. Stay on camera", hi: "परिवार को मत बताना। कैमरे पर रहो" },
    truth: { en: "They want you alone, because one other person would stop this. Tell someone now.", hi: "वे आपको अकेला रखना चाहते हैं, क्योंकि कोई दूसरा इसे रोक देगा। अभी किसी को बताइए।" },
    say: { en: "My family is here with me now.", hi: "मेरा परिवार अभी मेरे साथ है।" } },
  { id: "kyc_block",
    heard: { en: "Your account or SIM will be blocked today", hi: "आपका खाता या सिम आज बंद हो जाएगा" },
    truth: { en: "The deadline is there to rush you. Check in your bank's own app or at the branch.", hi: "यह समय-सीमा आपको जल्दबाज़ी में डालने के लिए है। बैंक के अपने ऐप या शाखा में जाँचें।" },
    say: { en: "I will visit the branch. Do not call again.", hi: "मैं शाखा जाऊँगा/जाऊँगी। दोबारा कॉल मत कीजिए।" } },
  { id: "screen_share",
    heard: { en: "Install this app or share your screen", hi: "यह ऐप डालिए या स्क्रीन शेयर कीजिए" },
    truth: { en: "With your screen they can read your OTPs and use your bank app.", hi: "आपकी स्क्रीन से वे OTP पढ़ सकते हैं और आपका बैंक ऐप चला सकते हैं।" },
    say: { en: "I will not install anything.", hi: "मैं कुछ भी इंस्टॉल नहीं करूँगा/करूँगी।" } },
  { id: "family_trouble",
    heard: { en: "Your son or daughter is in custody", hi: "आपका बेटा या बेटी हिरासत में है" },
    truth: { en: "Voices can be faked. Hang up and call your child on the number you already have.", hi: "आवाज़ नकली बनाई जा सकती है। फ़ोन काटें और बच्चे को उसके पुराने नंबर पर कॉल करें।" },
    say: { en: "I am calling them myself right now.", hi: "मैं अभी खुद उन्हें कॉल कर रहा/रही हूँ।" } },
  { id: "upi_receive",
    heard: { en: "Scan this QR or enter your PIN to receive money", hi: "पैसे पाने के लिए QR स्कैन करें या पिन डालें" },
    truth: { en: "You never need a UPI PIN to receive money. A PIN only sends it.", hi: "पैसे पाने के लिए UPI पिन कभी नहीं लगता। पिन से पैसे सिर्फ़ जाते हैं।" },
    say: { en: "I will not enter my PIN.", hi: "मैं अपना पिन नहीं डालूँगा/डालूँगी।" } },
];
