const MAX_SIDE = 2000;

export interface ImageText { readonly text: string; readonly fromQr: boolean }

async function draw(file: Blob): Promise<{ canvas: HTMLCanvasElement; pixels: ImageData }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("No canvas");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return { canvas, pixels: context.getImageData(0, 0, canvas.width, canvas.height) };
}

/** Read a QR code, or else the text, from a picture. All of it runs on this device. */
export async function readImage(file: Blob, onProgress: (share: number) => void): Promise<ImageText> {
  const { canvas, pixels } = await draw(file);
  const { default: jsQR } = await import("jsqr");
  const code = jsQR(pixels.data, pixels.width, pixels.height);
  if (code?.data) return { text: code.data, fromQr: true };
  const { createWorker } = await import("tesseract.js");
  const base = new URL("ocr/", document.baseURI).href;
  const worker = await createWorker(["eng", "hin"], 1, {
    workerPath: `${base}worker.min.js`, corePath: `${base}tesseract-core-simd-lstm.wasm.js`, langPath: base, workerBlobURL: false,
    logger: (event) => { if (event.status === "recognizing text") onProgress(event.progress); },
  });
  try {
    const { data } = await worker.recognize(canvas);
    return { text: data.text.replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim(), fromQr: false };
  } finally {
    await worker.terminate();
  }
}
