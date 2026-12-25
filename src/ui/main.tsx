import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { readAddressLang } from "./Header";
import { Boundary } from "./kit";
import { loadShared } from "./shared-in";
import "./styles.css";

readAddressLang();
const root = document.getElementById("root");
if (!root) throw new Error("The page has no #root element.");
try {
  await loadShared();
} catch (error) {
  console.error("Could not open what was shared", error);
}
createRoot(root).render(<StrictMode><Boundary><App /></Boundary></StrictMode>);

// Offline copy. Only on the real site: in development it would serve old files.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  try {
    await navigator.serviceWorker.register("sw.js");
  } catch (error) {
    console.warn("Offline use is not available", error);
  }
}
