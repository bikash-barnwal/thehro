import type { Text } from "./types";

export interface HelpContact {
  readonly id: string;
  readonly name: string;
  readonly href: string;
  readonly label: string;
  readonly use: Text;
}

export const CONTACTS: readonly HelpContact[] = [
  { id: "helpline_1930", name: "Cybercrime helpline", href: "tel:1930", label: "Call 1930",
    use: { en: "Money has gone to a scammer. Call as early as you can.", hi: "पैसे ठग को चले गए हैं। जितनी जल्दी हो सके कॉल करें।" } },
  { id: "cybercrime_portal", name: "National Cyber Crime Reporting Portal", href: "https://cybercrime.gov.in", label: "cybercrime.gov.in",
    use: { en: "File the written complaint and keep the acknowledgement number.", hi: "लिखित शिकायत दर्ज करें और पावती नंबर संभालकर रखें।" } },
  { id: "chakshu", name: "Sanchar Saathi (Chakshu)", href: "https://sancharsaathi.gov.in", label: "sancharsaathi.gov.in",
    use: { en: "Report a suspicious call, SMS or WhatsApp when no money was lost.", hi: "पैसे नहीं गए हों, तब भी संदिग्ध कॉल, SMS या WhatsApp की सूचना दें।" } },
  { id: "emergency_112", name: "Emergency", href: "tel:112", label: "Call 112",
    use: { en: "Someone is in danger or is being threatened in person.", hi: "कोई खतरे में है या सामने आकर धमका रहा है।" } },
];

export const DISCLAIMER: Text = {
  en: "Thehro is an independent project. It is not a government, police or bank service, and it cannot freeze or return money.",
  hi: "ठहरो एक स्वतंत्र प्रोजेक्ट है। यह सरकार, पुलिस या बैंक की सेवा नहीं है, और यह पैसे रोक या लौटा नहीं सकता।",
};
