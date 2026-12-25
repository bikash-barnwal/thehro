import { useState } from "react";
import { DOCUMENT_LABELS, type DocumentKind, type Documents, type Text } from "../core";
import { Button, ErrorNote } from "./kit";
import { ListenButton } from "./ListenButton";
import { S } from "./strings";
import { useText } from "./use-desk";

const DOCUMENTS = Object.entries(DOCUMENT_LABELS) as [DocumentKind, Text][];

export function DocumentView({ documents }: { documents: Documents }) {
  const t = useText();
  const [kind, setKind] = useState<DocumentKind>("complaint");
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const text = documents[kind];
  const show = (next: DocumentKind): void => { setKind(next); setStatus("idle"); };
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };
  const download = (): void => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `thehro-${kind.replace("_", "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="mt-8">
      <h3 className="text-xl font-bold">{t(S.draft)}</h3>
      <p className="mt-1 text-muted">{t(S.draftHint)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {DOCUMENTS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={id === kind} onClick={() => show(id)}
            className={`min-h-11 cursor-pointer rounded-lg border-2 px-4 font-semibold ${id === kind ? "border-ink bg-ink text-white" : "border-line-strong bg-white hover:border-ink"}`}>{t(label)}</button>
        ))}
      </div>
      <pre className="print-me mt-3 rounded-lg border border-line-strong bg-white p-5 font-sans whitespace-pre-wrap wrap-anywhere">{text}</pre>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button onClick={() => void copy()}>{status === "copied" ? t(S.copied) : t(S.copy)}</Button>
        {kind === "family_alert"
          ? <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-lg border border-line-strong px-5 font-semibold hover:bg-white">{t(S.whatsapp)}</a>
          : <Button quiet onClick={() => window.print()}>{t(S.print)}</Button>}
        <Button quiet onClick={download}>{t(S.download)}</Button>
        <ListenButton text={text} />
      </div>
      {status === "failed" && <ErrorNote>{t(S.copyFailed)}</ErrorNote>}
    </div>
  );
}
