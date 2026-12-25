import { checkMessage, redact } from "./check-message";
import { writeDocuments } from "./documents";
import { extractDetails, type Found } from "./extract";
import { buildPlan } from "./recovery";
import type { CaseEntry, DeskState, Documents, EntryKind, Incident, Lang, MessageCheck, Person, PlanStep, Result } from "./types";

const NOBODY: Person = { name: "", phone: "", address: "", bank: "" };
const EMPTY: DeskState = { version: 0, lang: "en", check: null, incident: null, incidentAt: null, dateOnly: false, entries: [], doneSteps: [], person: NOBODY, documents: null };
const STORAGE_KEY = "thehro-case-v2";
export const MAX_ENTRIES = 40;
export const MAX_ENTRY_LENGTH = 1000;

/** The page's one state object. Buttons and the assistant call the same methods. */
export class Desk {
  private state: DeskState = EMPTY;
  private readonly listeners = new Set<() => void>();
  private saving = false;

  constructor(private readonly storage: Storage | null = null, private readonly now: () => number = Date.now) {
    this.restore();
  }

  readonly getState = (): DeskState => this.state;
  readonly isSaving = (): boolean => this.saving;
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  setLang(lang: Lang): void { this.update({ lang }); }

  check(text: string): Result<{ check: MessageCheck }> {
    if (!text.trim()) return { ok: false, reason: "Paste the message first." };
    const check = checkMessage(text);
    this.update({ check });
    return { ok: true, check };
  }

  startPlan(incident: Incident, dateOnly = this.state.dateOnly && incident.minutesAgo === this.state.incident?.minutesAgo): Result<{ steps: readonly PlanStep[] }> {
    if (!Number.isFinite(incident.amountInr) || incident.amountInr < 0) return { ok: false, reason: "The amount must be zero or more." };
    if (!Number.isFinite(incident.minutesAgo) || incident.minutesAgo < 0) return { ok: false, reason: "The time must be zero or more minutes ago." };
    if (incident.method !== "nothing_paid" && incident.amountInr === 0) return { ok: false, reason: "Enter the amount that was paid." };
    const incidentAt = new Date(this.now() - incident.minutesAgo * 60_000).toISOString();
    this.update({ incident, incidentAt, dateOnly, doneSteps: [], documents: null });
    return { ok: true, steps: buildPlan(incident) };
  }

  toggleStep(id: string): void {
    const done = this.state.doneSteps;
    this.update({ doneSteps: done.includes(id) ? done.filter((step) => step !== id) : [...done, id] });
  }

  addEntry(kind: EntryKind, raw: string): Result<{ entry: CaseEntry }> {
    const value = raw.trim();
    if (!value) return { ok: false, reason: "The detail is empty." };
    if (value.length > MAX_ENTRY_LENGTH) return { ok: false, reason: `Keep it under ${MAX_ENTRY_LENGTH} characters.` };
    if (this.state.entries.length >= MAX_ENTRIES) return { ok: false, reason: `The case file holds ${MAX_ENTRIES} details.` };
    if (this.state.entries.some((entry) => entry.kind === kind && entry.value === value)) return { ok: false, reason: "That detail is already in the case file." };
    const entry: CaseEntry = { id: Math.max(0, ...this.state.entries.map((item) => item.id)) + 1, kind, value };
    this.update({ entries: [...this.state.entries, entry], documents: null });
    return { ok: true, entry };
  }

  removeEntry(id: number): void {
    this.update({ entries: this.state.entries.filter((entry) => entry.id !== id), documents: null });
  }

  setPerson(change: Partial<Person>): void {
    this.update({ person: { ...this.state.person, ...change }, documents: null });
  }

  /** Save the numbers, IDs and links in a scam message. Never treats a demand as a payment. */
  saveSender(text: string): Result<{ added: number }> {
    const { entries } = extractDetails(text, this.now());
    const added = entries.filter((entry) => this.addEntry(entry.kind, entry.value).ok).length;
    return added > 0 ? { ok: true, added } : { ok: false, reason: "No new number, ID or link was found in that text." };
  }

  /** Read proof of a payment, such as a bank SMS, and fill the case from it. Keeps what is already there. */
  autofill(text: string): Result<{ found: Found; added: number; planMade: boolean }> {
    const found = extractDetails(text, this.now());
    const added = found.entries.filter((entry) => this.addEntry(entry.kind, entry.value).ok).length;
    const before = this.state.incident;
    let planMade = false;
    if (found.amountInr !== null) {
      const at = found.happenedAt ?? this.state.incidentAt;
      const minutesAgo = at ? Math.max(0, Math.round((this.now() - Date.parse(at)) / 60_000)) : 10;
      const paidBy = before && before.method !== "nothing_paid" ? before.method : "upi";
      planMade = this.startPlan({ method: found.method ?? paidBy, amountInr: found.amountInr, minutesAgo, onCall: before?.onCall ?? false, sharedAccess: before?.sharedAccess ?? false }, found.happenedAt ? found.dateOnly : this.state.dateOnly).ok;
    }
    if (added === 0 && !planMade) return { ok: false, reason: "No amount, ID, number or link was found in that text." };
    return { ok: true, found, added, planMade };
  }

  prepareDocuments(lang: Lang): Result<{ documents: Documents }> {
    const { incident, incidentAt, dateOnly, entries, person, check } = this.state;
    if (!incident || !incidentAt) return { ok: false, reason: "Fill in how it was paid first, so the letters have the amount and time." };
    const documents = writeDocuments({ incident, incidentAt, dateOnly, entries, person, scam: check?.type?.name ?? null }, lang);
    this.update({ documents });
    return { ok: true, documents };
  }

  /** Read-only check used by the confirmation dialog and by clear(). */
  checkClear(expectedVersion: number): Result<{ entries: number; hasPlan: boolean }> {
    if (expectedVersion !== this.state.version) return { ok: false, reason: "The case changed. Read it again before clearing." };
    const hasPlan = this.state.incident !== null;
    if (!hasPlan && this.state.entries.length === 0 && !this.state.check) return { ok: false, reason: "There is nothing to clear." };
    return { ok: true, entries: this.state.entries.length, hasPlan };
  }

  clear(expectedVersion: number): Result<{ entries: number; hasPlan: boolean }> {
    const check = this.checkClear(expectedVersion);
    if (!check.ok) return check;
    this.update({ check: null, incident: null, incidentAt: null, dateOnly: false, entries: [], doneSteps: [], person: NOBODY, documents: null });
    return check;
  }

  setSaving(on: boolean): void {
    this.saving = on;
    if (!on) this.storage?.removeItem(STORAGE_KEY);
    this.update({});
  }

  /** What the assistant may see: numbers and IDs are masked. */
  safeView(): Record<string, unknown> {
    const { version, lang, check, incident, incidentAt, entries, doneSteps, documents } = this.state;
    return {
      version, language: lang, now: new Date(this.now()).toISOString(),
      lastCheck: check && { verdict: check.verdict, scamType: check.type?.name[lang], headline: check.headline[lang], redactedMessage: check.redacted, signs: check.flags.map((flag) => ({ reason: flag.reason[lang], quote: flag.quote })) },
      incident: incident && { ...incident, happenedAt: incidentAt },
      steps: incident ? buildPlan(incident).map((step) => ({ id: step.id, title: step.title[lang], detail: step.detail[lang], link: step.link?.href, done: doneSteps.includes(step.id) })) : [],
      caseDetails: entries.map((entry) => ({ id: entry.id, kind: entry.kind, value: redact(entry.value) })),
      documentsReady: documents !== null,
    };
  }

  private update(change: Partial<DeskState>): void {
    this.state = { ...this.state, ...change, version: this.state.version + 1 };
    this.persist();
    for (const listener of this.listeners) listener();
  }

  private persist(): void {
    if (!this.saving || !this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      this.saving = false; // Storage is full or blocked: the page then shows saving as off.
    }
  }

  private restore(): void {
    try {
      const saved = this.storage?.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as Partial<DeskState>;
      if (!Array.isArray(parsed.entries) || !Array.isArray(parsed.doneSteps)) return;
      this.state = { ...EMPTY, ...parsed, person: { ...NOBODY, ...parsed.person } };
      this.saving = true;
    } catch {
      this.storage?.removeItem(STORAGE_KEY);
    }
  }
}

function browserStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export const desk = new Desk(browserStorage());
