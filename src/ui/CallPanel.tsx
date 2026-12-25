import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { CLAIMS } from "../core";
import { S } from "./strings";
import { useText } from "./use-desk";

export function CallPanel() {
  const t = useText();
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <section aria-labelledby="call-title">
      <h2 id="call-title" className="text-2xl font-bold">{t(S.callTitle)}</h2>
      <p className="mt-1 text-muted">{t(S.callHint)}</p>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {CLAIMS.map((claim) => {
          const open = claim.id === openId;
          return (
            <li key={claim.id}>
              <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : claim.id)}
                className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 py-2.5 text-left text-lg font-semibold hover:text-stop">
                <span>“{t(claim.heard)}”</span>{open ? <Minus className="size-6 shrink-0 text-muted" /> : <Plus className="size-6 shrink-0 text-muted" />}
              </button>
              {open && (
                <div className="grid gap-3 pb-4 md:grid-cols-2">
                  <div><h3 className="font-semibold text-muted">{t(S.truth)}</h3><p className="mt-1 text-lg">{t(claim.truth)}</p></div>
                  <div className="rounded-lg bg-ink p-4 text-white"><h3 className="font-semibold text-sand">{t(S.say)}</h3><p className="mt-1 text-xl font-semibold">{t(claim.say)}</p></div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
