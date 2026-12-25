import { CirclePlay, IndianRupee, MessageSquareText, PhoneCall, Users, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";
import { CONTACTS, type Text } from "../core";
import { CallPanel } from "./CallPanel";
import { ContactLink } from "./ContactLink";
import { Header, withLang } from "./Header";
import { Boundary, buttonLook } from "./kit";
import { MessagePanel } from "./MessagePanel";
import { PaidPanel } from "./PaidPanel";
import { PracticePanel } from "./PracticePanel";
import { hasShared } from "./shared-in";
import { S } from "./strings";
import { useDesk, useText } from "./use-desk";

type Tab = "call" | "message" | "paid" | "practice";
const TABS: readonly { readonly id: Tab; readonly label: Text; readonly icon: LucideIcon; readonly Panel: ComponentType }[] = [
  { id: "call", label: S.tabCall, icon: PhoneCall, Panel: CallPanel },
  { id: "message", label: S.tabMessage, icon: MessageSquareText, Panel: MessagePanel },
  { id: "paid", label: S.tabPaid, icon: IndianRupee, Panel: PaidPanel },
  { id: "practice", label: S.tabPractice, icon: Users, Panel: PracticePanel },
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
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-8 md:px-6">
        <div className="py-4 md:py-6">
          <h1 className="max-w-3xl text-3xl leading-tight font-bold text-balance md:text-5xl">{t(S.title)}</h1>
          <p className="mt-2 text-lg text-muted md:text-xl">{t(S.intro)}</p>
          {/* A new tab, so a half-filled case on this page is not lost. */}
          <a href={withLang("guide.html", lang)} target="_blank" rel="noopener" className={`${buttonLook(true)} mt-3`}><CirclePlay className="size-5 shrink-0" />{t(S.guideLink)}</a>
        </div>
        <nav aria-label={t(S.tagline)} className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
          {TABS.map((item) => (
            <button key={item.id} type="button" aria-current={item.id === tab ? "true" : undefined} onClick={() => setTab(item.id)}
              className={`flex min-h-14 cursor-pointer items-center gap-2 rounded-lg border-2 px-3 py-2 text-left leading-snug font-semibold lg:text-lg ${item.id === tab ? "border-ink bg-ink text-white" : "border-line-strong bg-white hover:border-ink"}`}><item.icon className="size-5 shrink-0" />{t(item.label)}</button>
          ))}
        </nav>
        <div className="mt-6"><Boundary key={tab}><active.Panel /></Boundary></div>
        <section aria-labelledby="help-title" className="mt-10">
          <h2 id="help-title" className="text-2xl font-bold">{t(S.helpTitle)}</h2>
          <ul className="mt-2 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {CONTACTS.map((contact) => (
              <li key={contact.id}><ContactLink href={contact.href} label={contact.label} /><p>{t(contact.use)}</p></li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
