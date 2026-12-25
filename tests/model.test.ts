import { expect, it } from "vitest";
import { scoreMessage } from "../src/core/model";
import samples from "./parity.json";

it("scores 300 messages exactly as the training code does", () => {
  const off = samples.filter((sample) => Math.abs(scoreMessage(sample.text).score - sample.z) > 0.001);
  expect(off.map((sample) => sample.text)).toEqual([]);
});
