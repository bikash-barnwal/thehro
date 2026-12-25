import { Component, type ButtonHTMLAttributes, type ReactNode } from "react";
import { desk } from "../core";
import { LINKS_HI, REASONS_HI, S } from "./strings";

const BUTTON = "min-h-12 rounded-lg px-5 py-2.5 font-semibold cursor-pointer";
export const FIELD = "mt-1 block w-full min-h-12 rounded-lg border border-line-strong bg-white px-3 py-2 text-ink";

export function Button({ quiet = false, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { quiet?: boolean }) {
  const look = quiet ? "border border-line-strong text-ink hover:bg-sand" : "bg-ink text-white hover:bg-ink-soft";
  return <button type="button" {...props} className={`${BUTTON} ${look}`} />;
}

export const linkLabel = (label: string): string => (desk.getState().lang === "hi" ? LINKS_HI[label] ?? label : label);

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-dashed border-line-strong p-5 text-muted">{children}</p>;
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p role="alert" className="mt-3 font-semibold text-stop">{typeof children === "string" && desk.getState().lang === "hi" ? REASONS_HI[children] ?? children : children}</p>;
}

export class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true }; }
  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return <ErrorNote>{S.crashed[desk.getState().lang]}</ErrorNote>;
  }
}
