import { BookmarkPlus, Lightbulb, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { MAX_MESSAGE, desk, readPaymentLink, type MessageCheck, type PaymentLink, type Verdict } from "../core";
import { Button, Empty, ErrorNote, FIELD, LINK } from "./kit";
import { ListenButton } from "./ListenButton";
import { PhotoButton } from "./PhotoButton";
import { takeSharedText } from "./shared-in";
import { S } from "./strings";
import { useDesk, useText } from "./use-desk";

const EXAMPLE = "This is CBI Mumbai. A parcel in your name has illegal passports and drugs. You are under digital arrest. Do not tell anyone. Transfer your savings to the RBI safe account for verification.";
const LOOK: Readonly<Record<Verdict, string>> = { stop: "bg-stop text-white", careful: "bg-careful text-ink", no_signs: "bg-sand text-ink" };

function PaymentResult({ link }: { link: PaymentLink }) {
  const t = useText();
  return (
    <div className="mb-4 overflow-hidden rounded-lg border border-line-strong">
      <p className="bg-stop px-4 py-3 text-xl font-bold text-white">{t(S.payTitle)}</p>
      <div className="p-4">
        <p>{t(link.meaning)}</p>
        <dl className="mt-3 wrap-anywhere">
          <dt className="text-muted">{t(S.payTo)}</dt><dd className="font-semibold">{link.payee}</dd>
          {link.name && <><dt className="mt-2 text-muted">{t(S.payName)}</dt><dd className="font-semibold">{link.name}</dd></>}
        </dl>
      </div>
    </div>
  );
}

function CheckResult({ check }: { check: MessageCheck }) {
  const t = useText();
  const spoken = [t(check.headline), check.type && `${t(S.scamKind)}: ${t(check.type.name)}. ${t(S.comesNext)}: ${t(check.type.next)}`, ...check.flags.map((flag) => t(flag.reason))].filter(Boolean).join(" ");
  return (
    <div className="overflow-hidden rounded-lg border border-line-strong">
      <p className={`px-4 py-3 text-xl font-bold ${LOOK[check.verdict]}`}>{t(check.headline)}</p>
      <div className="space-y-3 p-4 empty:hidden">
        {check.type && (
          <div className="border-b border-line pb-3">
            <p className="text-muted">{t(S.scamKind)}</p><p className="text-lg font-bold">{t(check.type.name)}</p>
            <p className="mt-2 text-muted">{t(S.comesNext)}</p><p>{t(check.type.next)}</p>
          </div>
        )}
        {check.flags.length > 0 && (
          <ul className="space-y-3">
            {check.flags.map((flag) => (
              <li key={`${flag.id}-${flag.quote}`}><p className="font-semibold">{t(flag.reason)}</p>{flag.quote && <p className="wrap-anywhere text-muted">“{flag.quote}”</p>}</li>
            ))}
          </ul>
        )}
        {check.flags.length > 0 && <p className="text-sm text-muted">{t(S.masked)}</p>}
        <ListenButton text={spoken} />
      </div>
    </div>
  );
}

export function MessagePanel() {
  const t = useText();
  const { check } = useDesk();
  const [text, setText] = useState(() => takeSharedText()?.slice(0, MAX_MESSAGE) ?? "");
  const [link, setLink] = useState<{ readonly check: MessageCheck; readonly pay: PaymentLink } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const change = (value: string): void => { setText(value.slice(0, MAX_MESSAGE)); setSaved(false); };
  const submit = (event: FormEvent): void => {
    event.preventDefault();
    const result = desk.check(text);
    const pay = readPaymentLink(text);
    setLink(result.ok && pay ? { check: result.check, pay } : null);
    setError(result.ok ? null : result.reason);
  };
  const save = (): void => {
    const result = desk.saveSender(text);
    setSaved(result.ok);
    setError(result.ok ? null : result.reason);
  };
  // The assistant can check another message, so show the payment card only beside its own check.
  const pay = link && link.check === check ? link.pay : null;
  return (
    <section aria-labelledby="msg-title" className="grid gap-6 md:grid-cols-2">
      <form onSubmit={submit}>
        <h2 id="msg-title" className="text-2xl font-bold"><label htmlFor="msg">{t(S.msgTitle)}</label></h2>
        <p className="mt-1 text-muted">{t(S.msgHint)}</p>
        <textarea id="msg" rows={6} maxLength={MAX_MESSAGE} value={text} onChange={(event) => change(event.target.value)} className={`${FIELD} mt-3`} />
        {error && <ErrorNote>{error}</ErrorNote>}
        <div className="mt-3 flex flex-wrap items-start gap-2">
          <Button type="submit" icon={ShieldCheck}>{t(S.msgButton)}</Button>
          <PhotoButton onText={change} acceptShared />
          <Button quiet icon={Lightbulb} onClick={() => change(EXAMPLE)}>{t(S.msgExample)}</Button>
        </div>
        {check && check.verdict !== "no_signs" && text && <button type="button" onClick={save} className={`${LINK} mt-2`}><BookmarkPlus className="size-5 shrink-0" />{t(S.saveSender)}</button>}
        <p role="status" className="font-semibold empty:hidden">{saved ? t(S.senderSaved) : ""}</p>
      </form>
      <div aria-live="polite">
        {pay && <PaymentResult link={pay} />}
        {pay && check?.verdict === "no_signs" ? null : check ? <CheckResult check={check} /> : <Empty>{t(S.msgEmpty)}</Empty>}
      </div>
    </section>
  );
}
