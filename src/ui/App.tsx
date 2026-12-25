import { useEffect, useState, type ComponentType } from "react";
import { CONTACTS, desk, type Text } from "../core";
import { CallPanel } from "./CallPanel";
import { Boundary, linkLabel } from "./kit";
import { MessagePanel } from "./MessagePanel";
import { PaidPanel } from "./PaidPanel";
import { PracticePanel } from "./PracticePanel";
import { hasShared } from "./shared-in";
import { S } from "./strings";
import { useDesk, useText } from "./use-desk";

type Tab = "call" | "message" | "paid" | "practice";
const TABS: readonly { readonly id: Tab; readonly label: Text; readonly Panel: ComponentType }[] = [
  { id: "call", label: S.tabCall, Panel: CallPanel },
  { id: "message", label: S.tabMessage, Panel: MessagePanel },
  { id: "paid", label: S.tabPaid, Panel: PaidPanel },
  { id: "practice", label: S.tabPractice, Panel: PracticePanel },
];

export function App() {
  const t = useText();
  const { lang, incident, incidentAt, check } = useDesk();
  const [tab, setTab] = useState<Tab>(() => (hasShared() ? "message" : "call"));
  const active = TABS.find((item) => item.id === tab) ?? TABS[0]!;
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  // When the assistant makes a plan or checks a message, show where the result went.
  useEffect(() => { if (incident) setTab("paid"); }, [incident, incidentAt]);
  useEffect(() => { if (check) setTab("message"); }, [check]);
  return (
    <>
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
        <p className="flex items-center gap-3 text-xl font-bold"><img src="favicon.svg" alt="" width={32} height={32} />{lang === "hi" ? "ठहरो" : "Thehro"}</p>
        <div className="flex gap-3">
          <button type="button" lang={lang === "en" ? "hi" : "en"} onClick={() => desk.setLang(lang === "en" ? "hi" : "en")} className="min-h-11 cursor-pointer px-3 font-semibold underline">{lang === "en" ? "हिन्दी" : "English"}</button>
          <a href="tel:1930" className="inline-flex min-h-11 items-center rounded-lg bg-stop px-4 font-semibold whitespace-nowrap text-white">1930</a>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-12">
        <div className="py-8 md:py-12">
          <h1 className="max-w-3xl text-4xl leading-tight font-bold text-balance md:text-6xl">{t(S.title)}</h1>
          <p className="mt-4 text-xl text-muted">{t(S.intro)}</p>
        </div>
        <nav aria-label={t(S.tagline)} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TABS.map((item) => (
            <button key={item.id} type="button" aria-current={item.id === tab ? "true" : undefined} onClick={() => setTab(item.id)}
              className={`min-h-16 cursor-pointer rounded-lg border-2 px-4 py-3 text-left text-lg font-semibold ${item.id === tab ? "border-ink bg-ink text-white" : "border-line-strong bg-white hover:border-ink"}`}>{t(item.label)}</button>
          ))}
        </nav>
        <div className="mt-10"><Boundary key={tab}><active.Panel /></Boundary></div>
        <section aria-labelledby="help-title" className="mt-16">
          <h2 id="help-title" className="text-2xl font-bold">{t(S.helpTitle)}</h2>
          <ul className="mt-4 grid gap-x-10 gap-y-5 md:grid-cols-2">
            {CONTACTS.map((contact) => (
              <li key={contact.id}><a href={contact.href} className="inline-flex min-h-11 items-center text-lg font-bold text-stop underline">{linkLabel(contact.label)}</a><p>{t(contact.use)}</p></li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
