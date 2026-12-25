import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// core.js keeps a fixed name: site-actions.js and the bridge import the same module
// instance the page uses, so the assistant and the buttons share one state.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2022",
    rollupOptions: {
      input: { main: "index.html", guide: "guide.html", core: "src/core/index.ts" },
      preserveEntrySignatures: "strict",
      output: {
        entryFileNames: (chunk) => (chunk.name === "core" ? "assets/core.js" : "assets/[name]-[hash].js"),
      },
    },
  },
});
