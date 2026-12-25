// Puts the picture-reading files beside the site, so no picture or request goes to another server.
import { copyFile, mkdir } from "node:fs/promises";
const FILES = [
  ["tesseract.js/dist/worker.min.js", "worker.min.js"],
  ["tesseract.js-core/tesseract-core-simd-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js"],
  ["@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", "eng.traineddata.gz"],
  ["@tesseract.js-data/hin/4.0.0_best_int/hin.traineddata.gz", "hin.traineddata.gz"],
];
await mkdir("public/ocr", { recursive: true });
await Promise.all(FILES.map(([from, to]) => copyFile(`node_modules/${from}`, `public/ocr/${to}`)));
