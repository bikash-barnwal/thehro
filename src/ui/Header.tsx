import { Languages, Phone } from "lucide-react";
import { desk, type Lang } from "../core";
import { useDesk } from "./use-desk";

/** Takes the language from the address, so a link between pages keeps it. */
export function readAddressLang(): void {
  if (new URLSearchParams(location.search).get("lang") === "hi") desk.setLang("hi");
}
export const withLang = (href: string, lang: Lang): string => (lang === "hi" ? `${href}?lang=hi` : href);

export function Header() {
  const { lang } = useDesk();
  const other = lang === "en" ? "hi" : "en";
  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 md:px-6">
      <p className="flex items-center gap-2 text-xl font-bold"><img src="favicon.svg" alt="" width={32} height={32} />{lang === "hi" ? "ठहरो" : "Thehro"}</p>
      <div className="flex gap-2">
        <button type="button" lang={other} onClick={() => desk.setLang(other)} className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-2 font-semibold underline"><Languages className="size-5 shrink-0" />{other === "hi" ? "हिन्दी" : "English"}</button>
        <a href="tel:1930" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-stop px-4 font-semibold whitespace-nowrap text-white"><Phone className="size-5 shrink-0" />1930</a>
      </div>
    </header>
  );
}
