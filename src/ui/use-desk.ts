import { useSyncExternalStore } from "react";
import { desk, type DeskState, type Text } from "../core";

export function useDesk(): DeskState {
  return useSyncExternalStore(desk.subscribe, desk.getState);
}
export function useText(): (text: Text) => string {
  const { lang } = useDesk();
  return (text) => text[lang];
}
