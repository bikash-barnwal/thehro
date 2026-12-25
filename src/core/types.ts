export type Lang = "en" | "hi";
export interface Text { readonly en: string; readonly hi: string }

export type Verdict = "stop" | "careful" | "no_signs";
export interface Flag { readonly id: string; readonly reason: Text; readonly quote: string; readonly weight: number }
export interface MessageCheck {
  readonly verdict: Verdict;
  readonly headline: Text;
  readonly flags: readonly Flag[];
  readonly type: { readonly id: string; readonly name: Text; readonly next: Text } | null;
  readonly redacted: string;
}

export type PayMethod = "upi" | "bank" | "card" | "cash" | "crypto" | "gift_card" | "nothing_paid";
export interface Incident {
  readonly method: PayMethod;
  readonly amountInr: number;
  readonly minutesAgo: number;
  readonly onCall: boolean;
  readonly sharedAccess: boolean;
}
export interface PlanStep {
  readonly id: string;
  readonly title: Text;
  readonly detail: Text;
  readonly link?: { readonly label: string; readonly href: string };
}

export type EntryKind = "transaction_id" | "phone_number" | "upi_id" | "bank_account" | "link" | "acknowledgement" | "note";
export interface CaseEntry { readonly id: number; readonly kind: EntryKind; readonly value: string }

/** Filled in by the visitor for the letters. Never shown to the assistant. */
export interface Person { readonly name: string; readonly phone: string; readonly address: string; readonly bank: string }
export type DocumentKind = "complaint" | "bank_letter" | "call_script" | "family_alert";
export type Documents = Readonly<Record<DocumentKind, string>>;

export interface DeskState {
  readonly version: number;
  readonly lang: Lang;
  readonly check: MessageCheck | null;
  readonly incident: Incident | null;
  readonly incidentAt: string | null;
  /** The day is known but the clock time is not, so the letters must not state a time. */
  readonly dateOnly: boolean;
  readonly entries: readonly CaseEntry[];
  readonly doneSteps: readonly string[];
  readonly person: Person;
  readonly documents: Documents | null;
}
export type Result<T> = ({ readonly ok: true } & T) | { readonly ok: false; readonly reason: string };
