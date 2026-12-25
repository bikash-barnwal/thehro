// Usage: SET=set.jsonl PART=val npx vitest run --config ml/vitest.config.ts
import { appendFileSync, readFileSync } from "node:fs";
import { it } from "vitest";
import { checkMessage } from "../src/core/check-message";
interface Row { text: string; y: number; src: string; sub: string; part: string }
const rows = readFileSync(process.env.SET!, "utf8").trim().split("\n").map((line) => JSON.parse(line) as Row).filter((row) => row.part === process.env.PART);
it("measures", async () => {
  const old = process.env.OLD ? ((await import(process.env.OLD)) as { checkMessage: (text: string) => { verdict: string } }).checkMessage : null;
  const table = new Map<string, number[]>();
  const wrong: string[] = [];
  for (const row of rows) {
    const verdict = checkMessage(row.text).verdict;
    const before = old?.(row.text).verdict ?? "no_signs";
    const kind = row.y === 1 ? "scam" : row.y === 0 ? "genuine" : "advert";
    for (const key of [`${kind} ALL`, `${kind} ${row.src}${row.sub === "india" ? "_INDIA" : ""}`]) {
      const cell = table.get(key) ?? [0, 0, 0, 0, 0];
      cell[0]! += 1; if (verdict !== "no_signs") cell[1]! += 1; if (verdict === "stop") cell[2]! += 1; if (before !== "no_signs") cell[3]! += 1; if (before === "stop") cell[4]! += 1;
      table.set(key, cell);
    }
    if (row.y >= 0 && (verdict !== "no_signs") !== (row.y === 1)) wrong.push(`${kind}|${row.src}|${verdict}|${row.text.slice(0, 170)}`);
  }
  const pct = (n: number, d: number): string => `${((100 * n) / d).toFixed(1)}%`;
  const out = [...table].sort().map(([key, c]) => `${key.padEnd(34)} n=${String(c[0]).padStart(6)}  flagged ${pct(c[1]!, c[0]!).padStart(6)}  stop ${pct(c[2]!, c[0]!).padStart(6)}  | old flagged ${pct(c[3]!, c[0]!)} stop ${pct(c[4]!, c[0]!)}`);
  appendFileSync(process.env.REPORT!, `${process.env.PART} (${rows.length} messages)\n${out.join("\n")}\n`);
  if (process.env.WRONG) appendFileSync(process.env.WRONG, wrong.join("\n"));
}, 120_000);
