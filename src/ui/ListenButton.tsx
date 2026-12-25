import { Square, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, ErrorNote } from "./kit";
import { S } from "./strings";
import { useDesk, useText } from "./use-desk";

/** Reads text aloud with the device's own voice. Hidden where the browser has no speech. */
export function ListenButton({ text }: { text: string }) {
  const t = useText();
  const { lang } = useDesk();
  const [state, setState] = useState<"idle" | "speaking" | "failed">("idle");
  const supported = "speechSynthesis" in window;
  useEffect(() => {
    if (!supported) return;
    setState("idle");
    return () => speechSynthesis.cancel();
  }, [text, supported]);
  if (!supported) return null;
  const toggle = (): void => {
    speechSynthesis.cancel();
    if (state === "speaking") return setState("idle");
    const voice = speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith(lang));
    // Reading Hindi with an English voice is noise, so say plainly that there is no voice.
    if (!voice) return setState("failed");
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.9;
    speech.onend = () => setState("idle");
    speech.onerror = (event) => setState(event.error === "canceled" || event.error === "interrupted" ? "idle" : "failed");
    setState("speaking");
    speechSynthesis.speak(speech);
  };
  return (
    <span>
      <Button quiet icon={state === "speaking" ? Square : Volume2} onClick={toggle}>{t(state === "speaking" ? S.stopListening : S.listen)}</Button>
      {state === "failed" && <ErrorNote>{t(S.noVoice)}</ErrorNote>}
    </span>
  );
}
