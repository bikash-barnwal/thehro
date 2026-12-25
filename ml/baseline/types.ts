export type Lang = "en" | "hi";
export interface Text { readonly en: string; readonly hi: string }

export type Verdict = "stop" | "careful" | "no_signs";
export interface Flag { readonly id: string; readonly reason: Text; readonly quote: string; readonly weight: number }
export interface MessageCheck {
  readonly verdict: Verdict;
  readonly headline: Text;
  readonly flags: readonly Flag[];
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

export type EntryKind = "transaction_id" | "phone_number" | "upi_id" | "bank_account" | "link" | "note";
export interface CaseEntry { readonly id: number; readonly kind: EntryKind; readonly value: string }

export interface DeskState {
  readonly version: number;
  readonly lang: Lang;
  readonly check: MessageCheck | null;
  readonly incident: Incident | null;
  readonly incidentAt: string | null;
  readonly entries: readonly CaseEntry[];
  readonly doneSteps: readonly string[];
  readonly complaint: string | null;
}
export type Result<T> = ({ readonly ok: true } & T) | { readonly ok: false; readonly reason: string };
