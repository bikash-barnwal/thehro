// Runs the built site in a real browser. Usage: node tests/browser.mjs http://127.0.0.1:8080/
// Set BROWSER_CHANNEL=chrome or msedge to use an installed browser instead of Playwright's own.
import assert from "node:assert/strict";
import { chromium } from "playwright";
const site = process.argv[2];
const only = process.argv[3] ?? ""; // Optional: run just the checks whose name contains this.
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined });
const problems = [];
const outside = new Set();
const PHONE_TEXT = (lines, font) => `<body style="margin:0;background:#fff"><div style="width:760px;padding:30px;font:30px/1.5 ${font};color:#111">${lines}</div>`;

async function open(context, url = site) {
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
  page.on("request", (request) => { const { origin, protocol } = new URL(request.url()); if (protocol.startsWith("http") && origin !== new URL(site).origin) outside.add(origin); });
  await page.goto(url);
  await page.getByRole("heading", { level: 1 }).waitFor();
  return page;
}
async function check(name, run) {
  if (!name.includes(only)) return;
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const start = Date.now();
  try { await run(context); console.log(`ok    ${name} (${Date.now() - start} ms)`); } catch (error) { console.log(`FAIL  ${name}: ${error.message.slice(0, 400)}`); process.exitCode = 1; }
  await context.close();
}
async function picture(html) {
  const page = await browser.newPage({ viewport: { width: 820, height: 420 } });
  await page.setContent(html);
  const buffer = await page.screenshot();
  await page.close();
  return { name: "sms.png", mimeType: "image/png", buffer };
}
const goTo = (page, label) => page.locator("nav").getByText(label).click();

const checks = [
  check("scam message gets Stop, a type and a warning", async (context) => {
    const page = await open(context);
    await goTo(page, "I got a message");
    await page.locator("#msg").fill("Hi mom my phone broke, this is my new number 9876543210. Send Rs 20,000 urgently");
    await page.getByRole("button", { name: "Check this message" }).click();
    await page.getByText("Stop. This looks like a scam.").waitFor();
    await page.getByText("Someone posing as family").waitFor();
    await page.getByRole("button", { name: "Save sender details" }).click();
    await page.getByText("Saved in your case file").waitFor();
    await goTo(page, "I already paid");
    await page.getByText("9876543210").waitFor();
    await page.getByText("Your steps will appear here").waitFor();
  }),
  check("bank SMS fills the case and all four letters", async (context) => {
    const page = await open(context);
    await goTo(page, "I already paid");
    await page.getByRole("button", { name: "Fill my case" }).click();
    await page.getByRole("alert").waitFor();
    await page.getByLabel("Fill this in for me").fill("Rs.50,000.00 debited from A/c XX1234 on 20-12-26 by UPI Ref 636012345678 to thief@okaxis. Avl Bal Rs 1,02,400 -SBI");
    await page.getByRole("button", { name: "Fill my case" }).click();
    assert.equal(await page.locator("input[type=number]").inputValue(), "50000");
    await page.getByLabel("Name", { exact: true }).fill("Asha Rao");
    await page.getByRole("button", { name: "Write my letters" }).click();
    for (const [label, words] of [["Police complaint", ["Asha Rao", "50,000", "636012345678", "20 December 2026"]], ["Letter to bank", ["fraud dispute", "636012345678"]], ["What to say on 1930", ["acknowledgement number", "50,000"]], ["Warning for family", ["hang up"]]]) {
      await page.getByRole("button", { name: label }).click();
      const text = await page.locator("pre").textContent();
      for (const word of words) assert.ok(text.includes(word), `${label} lacks ${word}`);
    }
  }),
  check("QR picture shows who gets the money", async (context) => {
    const page = await open(context);
    await goTo(page, "I got a message");
    await page.locator("input[type=file]").setInputFiles("tests/pictures/qr.png");
    await page.getByText("Text was read from the picture").waitFor();
    await page.getByRole("button", { name: "Check this message" }).click();
    await page.getByText("This QR or link takes money from you").waitFor();
    await page.getByText("Army Officer").waitFor();
    assert.equal(await page.getByText("No scam signs found").count(), 0);
  }),
  ...[["English", "Dear customer your SBI account will be blocked today. Update KYC here http://sbi-kyc.xyz or call 9876543210", "Arial, sans-serif", "9876543210"],
    ["Hindi", "आपका बैंक खाता आज बंद हो जाएगा। केवाईसी के लिए तुरंत कॉल करें 9876543210", "'Noto Sans Devanagari', sans-serif", "9876543210"]].map(([lang, words, font, must]) => check(`${lang} screenshot is read and flagged`, async (context) => {
    const page = await open(context);
    await goTo(page, "I got a message");
    await page.locator("input[type=file]").setInputFiles(await picture(PHONE_TEXT(words, font)));
    await page.getByText("Text was read from the picture").waitFor({ timeout: 60_000 });
    const read = await page.locator("#msg").inputValue();
    assert.ok(read.includes(must), `read: ${read}`);
    await page.getByRole("button", { name: "Check this message" }).click();
    await page.getByText("Stop. This looks like a scam.").or(page.getByText(/^Be careful/)).first().waitFor({ timeout: 5000 });
  })),
  check("works offline after one visit, and takes shared messages", async (context) => {
    const page = await open(context);
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    const target = await page.evaluate(async () => {
      const form = new FormData();
      form.set("text", "You won KBC lottery, pay Rs 5,000 tax");
      return (await fetch("./share", { method: "POST", body: form, redirect: "manual" })).type;
    });
    assert.equal(target, "opaqueredirect");
    await context.setOffline(true);
    await page.goto(`${site}#shared`);
    await page.reload();
    await page.locator("#msg").waitFor();
    assert.match(await page.locator("#msg").inputValue(), /KBC lottery/);
    assert.equal(await page.evaluate(() => caches.has("thehro-shared")), false);
    await page.getByRole("button", { name: "Check this message" }).click();
    await page.getByText("Fake prize or lottery").waitFor();
  }),
  check("fits a small phone in Hindi", async (context) => {
    const page = await open(context);
    await page.setViewportSize({ width: 360, height: 740 });
    await page.getByRole("button", { name: "हिन्दी" }).click();
    await page.getByRole("link", { name: "1930 पर कॉल करें" }).waitFor();
    await page.getByRole("heading", { name: "ठहरो से पूछें", exact: true }).waitFor();
    await page.locator("#assistant-status").getByText("सहायक तैयार है").waitFor();
    assert.equal(await page.getByText("Ask Thehro", { exact: true }).isVisible(), false);
    for (const tab of ["मुझे एक संदेश मिला", "मैंने पैसे दे दिए", "परिवार के साथ अभ्यास"]) {
      await goTo(page, tab);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tab} is too wide`);
    }
  }),
  check("guide page fits every screen, in both languages, with a playable video", async (context) => {
    for (const [query, title] of [["", "How Thehro works"], ["?lang=hi", "ठहरो कैसे काम करता है"]]) {
      const page = await open(context, `${site}guide.html${query}`);
      await page.getByRole("heading", { level: 1, name: title }).waitFor();
      await page.evaluate(() => { for (const image of document.images) image.loading = "eager"; });
      await page.waitForFunction(() => document.images.length >= 7 && [...document.images].every((image) => image.naturalWidth > 0));
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${title} is too wide at ${width}`);
      }
      const seconds = await page.locator("video").evaluate((video) => new Promise((resolve, reject) => { video.onloadedmetadata = () => resolve(video.duration); video.onerror = () => reject(new Error("video did not load")); video.preload = "metadata"; video.load(); }));
      assert.ok(seconds > 60);
    }
  }),
  check("chat box does not cover the footer on a phone", async (context) => {
    const page = await open(context);
    await page.setViewportSize({ width: 360, height: 740 });
    await page.locator("#ns-newchat").waitFor();
    const gap = await page.evaluate(() => document.querySelector(".foot").getBoundingClientRect().top - document.querySelector("#ns-newchat").getBoundingClientRect().bottom);
    assert.ok(gap >= 0, `overlaps by ${-gap}px`);
  }),
  check("assistant answers without a key, and a visitor's own key never goes to this site", async (context) => {
    context.setDefaultTimeout(90_000); // The chat runtime is many files, so a slow computer needs longer.
    const calls = [];
    const stream = (text) => ({ status: 200, contentType: "text/event-stream", headers: { "Access-Control-Allow-Origin": "*" }, body: `data: ${JSON.stringify({ choices: [{ delta: { content: text }, finish_reason: "stop" }] })}\n\ndata: [DONE]\n\n` });
    await context.route("**/chat/completions", async (route) => {
      const request = route.request();
      if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" } });
      calls.push({ host: new URL(request.url()).host, auth: request.headers().authorization });
      return route.fulfill(stream("Hang up now."));
    });
    await context.route("**/v1/models", (route) => route.fulfill({ status: 200, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, json: { data: [{ id: "alibaba/qwen3.8-flash" }] } }));
    // Not open(): these calls are answered here, so they are not real calls to other sites.
    const page = await context.newPage();
    await page.goto(site);
    const ask = async (text) => { await page.getByPlaceholder("Type a request").fill(text); await page.locator("#ns-send").click(); };
    await page.locator("#assistant-status").getByText("Assistant ready").waitFor();
    await page.locator(".assistant-settings > summary").click();
    await page.locator("#ns-in-use").getByText("free NVIDIA Nemotron").waitFor();
    await ask("Am I under arrest?");
    await page.getByText("Hang up now.").first().waitFor();
    assert.deepEqual([...new Set(calls.map((call) => `${call.host} ${call.auth}`))], ["thehro-swart.vercel.app undefined"]);
    calls.length = 0;
    await page.getByPlaceholder("Paste your API key").fill("visitor-own-value");
    await page.locator("#ns-apply").click();
    // The panel is built again and may be closed, so wait for the text, not for it to show.
    await page.locator("#ns-in-use").getByText("alue").waitFor({ state: "attached" });
    await ask("And now?");
    await page.waitForFunction(() => document.querySelectorAll("#ns-msgs .ns-msg.user").length > 0);
    for (let i = 0; i < 100 && calls.length === 0; i += 1) await page.waitForTimeout(100);
    assert.deepEqual([...new Set(calls.map((call) => `${call.host} ${call.auth}`))], ["api.otari.ai Bearer visitor-own-value"]);
  }),
];
await Promise.all(checks);
await browser.close();
console.log("Other sites contacted:", outside.size ? [...outside].join(", ") : "none");
console.log("Page errors:", problems.length ? [...new Set(problems)].join("\n") : "none");
if (outside.size) process.exitCode = 1;
