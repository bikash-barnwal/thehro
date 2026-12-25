import { FilePenLine, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { KIND_LABELS, MAX_ENTRY_LENGTH, desk, type EntryKind, type Text } from "../core";
import { DocumentView } from "./DocumentView";
import { Button, Empty, ErrorNote, FIELD, LINK } from "./kit";
import { S } from "./strings";
import { useDesk, useText } from "./use-desk";

const KINDS = Object.entries(KIND_LABELS) as [EntryKind, Text][];

const PERSON = ["name", "phone", "address", "bank"] as const;

function PersonForm() {
  const t = useText();
  const { person } = useDesk();
  return (
    <fieldset className="mt-6">
      <legend className="text-xl font-bold">{t(S.yourDetails)}</legend>
      <p className="text-muted">{t(S.yourDetailsHint)}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {PERSON.map((field) => (
          <label key={field} className="font-semibold">{t(S[field])}
            <input value={person[field]} maxLength={200} type={field === "phone" ? "tel" : "text"} autoComplete={{ name: "name", phone: "tel", address: "street-address", bank: "off" }[field]}
              onChange={(event) => desk.setPerson({ [field]: event.target.value })} className={FIELD} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CaseFile() {
  const t = useText();
  const { entries, documents, lang } = useDesk();
  const [kind, setKind] = useState<EntryKind>("transaction_id");
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const add = (event: FormEvent): void => {
    event.preventDefault();
    const result = desk.addEntry(kind, value);
    setError(result.ok ? null : result.reason);
    if (result.ok) setValue("");
  };
  const write = (): void => {
    const result = desk.prepareDocuments(lang);
    setError(result.ok ? null : result.reason);
  };
  return (
    <section aria-labelledby="case-title" className="rounded-xl bg-sand p-4 md:p-6">
      <h2 id="case-title" className="text-2xl font-bold">{t(S.caseTitle)}</h2>
      <form onSubmit={add} className="mt-3 grid items-end gap-3 md:grid-cols-[1fr_2fr_auto]">
        <label className="font-semibold">{t(S.detailType)}
          <select value={kind} onChange={(event) => setKind(event.target.value as EntryKind)} className={FIELD}>
            {KINDS.map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
          </select>
        </label>
        <label className="font-semibold">{t(S.detail)}
          <input value={value} maxLength={MAX_ENTRY_LENGTH} onChange={(event) => setValue(event.target.value)} className={FIELD} />
        </label>
        <Button type="submit" quiet icon={Plus}>{t(S.add)}</Button>
      </form>
      <div className="mt-4">
        {entries.length === 0 ? <Empty>{t(S.caseEmpty)}</Empty> : (
          <ul className="divide-y divide-line-strong border-y border-line-strong">
            {entries.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-1">
                <span className="wrap-anywhere"><span className="text-muted">{t(KIND_LABELS[entry.kind])}: </span>{entry.value}</span>
                <button type="button" onClick={() => desk.removeEntry(entry.id)} aria-label={`${t(S.remove)}: ${entry.value}`} className={`${LINK} shrink-0 px-1`}><Trash2 className="size-5 shrink-0" />{t(S.remove)}</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <PersonForm />
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button icon={FilePenLine} onClick={write}>{t(S.write)}</Button>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={desk.isSaving()} onChange={(event) => desk.setSaving(event.target.checked)} className="size-5 accent-ink" />{t(S.save)}</label>
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
      {documents && <DocumentView documents={documents} />}
    </section>
  );
}
