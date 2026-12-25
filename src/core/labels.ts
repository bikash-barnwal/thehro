import type { DocumentKind, EntryKind, PayMethod, Text } from "./types";

export const KIND_LABELS: Readonly<Record<EntryKind, Text>> = {
  transaction_id: { en: "Transaction ID", hi: "ट्रांज़ैक्शन ID" },
  phone_number: { en: "Caller's phone number", hi: "कॉल करने वाले का नंबर" },
  upi_id: { en: "Scammer's UPI ID", hi: "ठग की UPI ID" },
  bank_account: { en: "Scammer's bank account", hi: "ठग का बैंक खाता" },
  link: { en: "Website or link", hi: "वेबसाइट या लिंक" },
  acknowledgement: { en: "1930 or portal acknowledgement number", hi: "1930 या पोर्टल का पावती नंबर" },
  note: { en: "What happened", hi: "क्या हुआ" },
};
export const METHOD_LABELS: Readonly<Record<PayMethod, Text>> = {
  upi: { en: "UPI", hi: "UPI" },
  bank: { en: "Bank transfer", hi: "बैंक ट्रांसफ़र" },
  card: { en: "Card", hi: "कार्ड" },
  cash: { en: "Cash", hi: "नकद" },
  crypto: { en: "Crypto", hi: "क्रिप्टो" },
  gift_card: { en: "Gift card", hi: "गिफ़्ट कार्ड" },
  nothing_paid: { en: "Nothing paid", hi: "कुछ नहीं दिया" },
};

export const DOCUMENT_LABELS: Readonly<Record<DocumentKind, Text>> = {
  complaint: { en: "Police complaint", hi: "पुलिस शिकायत" },
  bank_letter: { en: "Letter to bank", hi: "बैंक को पत्र" },
  call_script: { en: "What to say on 1930", hi: "1930 पर क्या कहें" },
  family_alert: { en: "Warning for family", hi: "परिवार के लिए चेतावनी" },
};
