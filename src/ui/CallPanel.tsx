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
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {CLAIMS.map((claim) => {
          const open = claim.id === openId;
          return (
            <li key={claim.id}>
              <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : claim.id)}
                className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-3 text-left text-lg font-semibold hover:text-stop">
                <span>“{t(claim.heard)}”</span><span aria-hidden="true" className="text-2xl text-muted">{open ? "−" : "+"}</span>
              </button>
              {open && (
                <div className="grid gap-4 pb-6 md:grid-cols-2">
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
