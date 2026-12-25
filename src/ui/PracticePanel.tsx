import { useState } from "react";
import { DRILLS, type Drill } from "../core";
import { S } from "./strings";
import { useText } from "./use-desk";

function DrillCard({ drill }: { drill: Drill }) {
  const t = useText();
  const [picked, setPicked] = useState<number | null>(null);
  const answer = picked === null ? undefined : drill.options[picked];
  return (
    <li className="py-6">
      <p className="max-w-prose text-lg font-semibold">{t(drill.scene)}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {drill.options.map((option, index) => (
          <button key={option.text.en} type="button" aria-pressed={picked === index} onClick={() => setPicked(index)}
            className={`min-h-12 cursor-pointer rounded-lg border px-4 py-2 text-left ${picked === index ? "border-ink bg-ink text-white" : "border-line-strong bg-white hover:bg-sand"}`}>{t(option.text)}</button>
        ))}
      </div>
      <p aria-live="polite" className={`mt-3 min-h-7 font-semibold ${answer?.right ? "text-good" : "text-stop"}`}>{answer && t(answer.why)}</p>
    </li>
  );
}

export function PracticePanel() {
  const t = useText();
  return (
    <section aria-labelledby="practice-title">
      <h2 id="practice-title" className="text-2xl font-bold">{t(S.practiceTitle)}</h2>
      <p className="mt-1 text-muted">{t(S.practiceHint)}</p>
      <ol className="mt-4 divide-y divide-line border-y border-line">{DRILLS.map((drill) => <DrillCard key={drill.id} drill={drill} />)}</ol>
    </section>
  );
}
