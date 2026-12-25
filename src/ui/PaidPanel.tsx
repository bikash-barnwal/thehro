import { ListChecks } from "lucide-react";
import { useState, type FormEvent } from "react";
import { METHOD_LABELS, buildPlan, desk, type PayMethod, type Text } from "../core";
import { AutoFill } from "./AutoFill";
import { CaseFile } from "./CaseFile";
import { ListenButton } from "./ListenButton";
import { ContactLink } from "./ContactLink";
import { Button, Empty, ErrorNote, FIELD } from "./kit";
import { S } from "./strings";
import { useDesk, useText } from "./use-desk";

const TIMES: readonly { readonly minutes: number; readonly label: Text }[] = [
  { minutes: 10, label: { en: "Just now", hi: "अभी-अभी" } },
  { minutes: 60, label: { en: "About an hour", hi: "करीब एक घंटा" } },
  { minutes: 360, label: { en: "Earlier today", hi: "आज ही, कुछ घंटे पहले" } },
  { minutes: 1440, label: { en: "Yesterday", hi: "कल" } },
  { minutes: 10080, label: { en: "About a week", hi: "करीब एक हफ़्ता" } },
];
const METHODS = Object.entries(METHOD_LABELS) as [PayMethod, Text][];

function Steps() {
  const t = useText();
  const { incident, doneSteps } = useDesk();
  if (!incident) return <Empty>{t(S.planEmpty)}</Empty>;
  const plan = buildPlan(incident);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{t(S.planTitle)}</h2>
        <ListenButton text={plan.map((step, i) => `${i + 1}. ${t(step.title)}. ${t(step.detail)}`).join(" ")} />
      </div>
      <ol className="mt-3 divide-y divide-line border-y border-line">
        {plan.map((step) => {
          const done = doneSteps.includes(step.id);
          return (
            <li key={step.id} className="flex gap-3 py-3">
              <input id={`step-${step.id}`} type="checkbox" checked={done} onChange={() => desk.toggleStep(step.id)} className="mt-1 size-6 shrink-0 accent-ink" />
              <div>
                <label htmlFor={`step-${step.id}`} className={`text-lg font-semibold ${done ? "text-muted line-through" : ""}`}>{t(step.title)}</label>
                <p className="mt-1">{t(step.detail)}</p>
                {step.link && <ContactLink href={step.link.href} label={step.link.label} />}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function PaymentForm() {
  const t = useText();
  const { incident } = useDesk();
  const [method, setMethod] = useState<PayMethod>(incident?.method ?? "upi");
  const [amount, setAmount] = useState(incident?.amountInr ? String(incident.amountInr) : "");
  const [minutesAgo, setMinutesAgo] = useState(incident?.minutesAgo ?? 10);
  const [onCall, setOnCall] = useState(incident?.onCall ?? false);
  const [sharedAccess, setSharedAccess] = useState(incident?.sharedAccess ?? false);
  const [error, setError] = useState<string | null>(null);
  const known = TIMES.some((time) => time.minutes === minutesAgo);
  const unpaid = method === "nothing_paid";
  const submit = (event: FormEvent): void => {
    event.preventDefault();
    const result = desk.startPlan({ method, amountInr: unpaid ? 0 : Number(amount), minutesAgo, onCall, sharedAccess });
    setError(result.ok ? null : result.reason);
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <h2 className="text-2xl font-bold">{t(S.paidTitle)}</h2>
      <label className="block font-semibold">{t(S.method)}
        <select value={method} onChange={(event) => setMethod(event.target.value as PayMethod)} className={FIELD}>
          {METHODS.map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
        </select>
      </label>
      {!unpaid && <label className="block font-semibold">{t(S.amount)}
        <input type="number" inputMode="numeric" min={1} step="any" value={amount} onChange={(event) => setAmount(event.target.value)} className={FIELD} />
      </label>}
      <label className="block font-semibold">{t(S.when)}
        <select value={minutesAgo} onChange={(event) => setMinutesAgo(Number(event.target.value))} className={FIELD}>
          {!known && <option value={minutesAgo}>{t(S.keepTime)}</option>}
          {TIMES.map((time) => <option key={time.minutes} value={time.minutes}>{t(time.label)}</option>)}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={onCall} onChange={(event) => setOnCall(event.target.checked)} className="size-5 accent-ink" />{t(S.onCall)}</label>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={sharedAccess} onChange={(event) => setSharedAccess(event.target.checked)} className="size-5 accent-ink" />{t(S.access)}</label>
      {error && <ErrorNote>{error}</ErrorNote>}
      <Button type="submit" icon={ListChecks}>{t(S.planButton)}</Button>
    </form>
  );
}

export function PaidPanel() {
  const { incidentAt } = useDesk();
  return (
    <div className="space-y-8">
      <AutoFill />
      <div className="grid gap-6 md:grid-cols-[2fr_3fr]">
        <PaymentForm key={incidentAt ?? "new"} />
        <div aria-live="polite"><Steps /></div>
      </div>
      <CaseFile />
    </div>
  );
}
