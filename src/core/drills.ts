import type { Text } from "./types";

export interface Drill { readonly id: string; readonly scene: Text; readonly options: readonly { readonly text: Text; readonly right: boolean; readonly why: Text }[] }

export const DRILLS: readonly Drill[] = [
  { id: "video_police",
    scene: { en: "A man in uniform on WhatsApp video says your Aadhaar was used in a crime. He says you must stay on camera until you are cleared.", hi: "WhatsApp वीडियो पर वर्दी में एक आदमी कहता है कि आपका आधार अपराध में इस्तेमाल हुआ है। जाँच पूरी होने तक कैमरे पर रहना होगा।" },
    options: [
      { text: { en: "Stay on and explain that I am innocent", hi: "लाइन पर रहकर समझाऊँ कि मैं निर्दोष हूँ" }, right: false, why: { en: "The longer you stay, the more pressure they build.", hi: "जितनी देर रहेंगे, वे उतना दबाव बढ़ाएँगे।" } },
      { text: { en: "Hang up and call my family", hi: "फ़ोन काटकर परिवार को कॉल करूँ" }, right: true, why: { en: "Right. Hanging up breaks the trick, and it is not a crime.", hi: "सही। फ़ोन काटते ही चाल टूट जाती है, और यह अपराध नहीं है।" } },
    ] },
  { id: "olx_qr",
    scene: { en: "You are selling a sofa online. The buyer sends a QR code and says to scan it and enter your PIN to get the money.", hi: "आप ऑनलाइन सोफ़ा बेच रहे हैं। खरीदार QR भेजकर कहता है कि पैसे पाने के लिए स्कैन करके पिन डालें।" },
    options: [
      { text: { en: "Refuse. A PIN only sends money", hi: "मना करूँ। पिन से पैसे सिर्फ़ जाते हैं" }, right: true, why: { en: "Right. You never enter a PIN to receive money.", hi: "सही। पैसे पाने के लिए पिन कभी नहीं डालना होता।" } },
      { text: { en: "Try it with ₹1 first", hi: "पहले ₹1 से जाँचूँ" }, right: false, why: { en: "A small test makes you trust them before the big request.", hi: "छोटी रकम भरोसा दिलाने के लिए होती है, फिर बड़ी माँग आती है।" } },
    ] },
  { id: "child_voice",
    scene: { en: "You hear your daughter crying. A man says she is in custody and needs ₹50,000 now.", hi: "आपको अपनी बेटी के रोने की आवाज़ आती है। एक आदमी कहता है कि वह हिरासत में है और अभी ₹50,000 चाहिए।" },
    options: [
      { text: { en: "Pay quickly, then check", hi: "पहले पैसे भेजूँ, फिर पता करूँ" }, right: false, why: { en: "Money sent in a hurry is hard to get back, and voices can be faked.", hi: "जल्दी में भेजे पैसे वापस पाना कठिन है, और आवाज़ नकली हो सकती है।" } },
      { text: { en: "Hang up and call her own number", hi: "फ़ोन काटकर उसके नंबर पर कॉल करूँ" }, right: true, why: { en: "Right. A call to the number you already have settles it.", hi: "सही। पहले से मौजूद नंबर पर कॉल करने से सच पता चल जाता है।" } },
    ] },
];
