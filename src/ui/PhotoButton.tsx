import { ImageUp } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Button, ErrorNote } from "./kit";
import { readImage } from "./read-image";
import { takeSharedImage } from "./shared-in";
import { S } from "./strings";
import { useText } from "./use-desk";

type State = { readonly kind: "idle" | "done" | "nothing" | "failed" } | { readonly kind: "reading"; readonly share: number };

export function PhotoButton({ onText, acceptShared = false }: { onText: (text: string) => void; acceptShared?: boolean }) {
  const t = useText();
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const read = async (file: Blob): Promise<void> => {
    setState({ kind: "reading", share: 0 });
    try {
      const { text } = await readImage(file, (share) => setState({ kind: "reading", share }));
      if (!text) return setState({ kind: "nothing" });
      onText(text);
      setState({ kind: "done" });
    } catch (error) {
      console.error("Could not read the picture", error);
      setState({ kind: "failed" });
    }
  };
  const pick = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void read(file);
  };
  useEffect(() => {
    const shared = acceptShared ? takeSharedImage() : null;
    if (shared) void read(shared);
    // Runs once: a shared picture is taken only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div>
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      <Button quiet icon={ImageUp} disabled={state.kind === "reading"} onClick={() => input.current?.click()}>{t(S.photo)}</Button>
      <p role="status" className="mt-2 text-muted empty:hidden">
        {state.kind === "reading" ? `${t(S.reading)} ${Math.round(state.share * 100)}%` : state.kind === "done" ? t(S.readDone) : ""}
      </p>
      {state.kind === "nothing" && <ErrorNote>{t(S.readNothing)}</ErrorNote>}
      {state.kind === "failed" && <ErrorNote>{t(S.readFailed)}</ErrorNote>}
    </div>
  );
}
