import { WandSparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { MAX_MESSAGE, desk } from "../core";
import { Button, ErrorNote, FIELD } from "./kit";
import { PhotoButton } from "./PhotoButton";
import { S } from "./strings";
import { useText } from "./use-desk";

export function AutoFill() {
  const t = useText();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<"plan" | "noDate" | "details" | null>(null);
  const submit = (event: FormEvent): void => {
    event.preventDefault();
    const result = desk.autofill(text);
    setError(result.ok ? null : result.reason);
    setDone(result.ok ? (!result.planMade ? "details" : result.found.happenedAt ? "plan" : "noDate") : null);
  };
  return (
    <form onSubmit={submit} className="rounded-xl bg-sand p-4 md:p-6">
      <h2 className="text-2xl font-bold"><label htmlFor="fill">{t(S.fillTitle)}</label></h2>
      <p className="mt-1 text-muted">{t(S.fillHint)}</p>
      <textarea id="fill" rows={4} maxLength={MAX_MESSAGE} value={text} onChange={(event) => setText(event.target.value)} className={`${FIELD} mt-3`} />
      <div className="mt-3 flex flex-wrap items-start gap-2">
        <Button type="submit" icon={WandSparkles}>{t(S.fillButton)}</Button>
        <PhotoButton onText={(read) => setText(read.slice(0, MAX_MESSAGE))} />
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
      <p role="status" className="mt-3 font-semibold empty:hidden">{done === "plan" ? t(S.filled) : done === "noDate" ? t(S.filledNoDate) : done === "details" ? t(S.filledNoAmount) : ""}</p>
    </form>
  );
}
