import { describe, expect, it } from "vitest";
import { Desk, buildPlan, checkMessage, extractDetails, readPaymentLink, redact, type Incident } from "../src/core";

const paid: Incident = { method: "upi", amountInr: 50000, minutesAgo: 20, onCall: true, sharedAccess: false };

describe("checkMessage", () => {
  it.each([
    "You are under digital arrest. Do not disconnect the video call.",
    "Your parcel has MDMA drugs. Transfer all funds to RBI safe account for verification.",
    "Dear customer your SBI account will be blocked today. Update KYC http://sbi-kyc-update.xyz",
    "Sir please share the OTP you received",
    "Bhai OTP bhejo jaldi",
    "Scan this QR and enter PIN to receive refund",
    "Install AnyDesk so our officer can help",
    "आप डिजिटल अरेस्ट में हैं, किसी को मत बताना",
  ])("says stop: %s", (text) => expect(checkMessage(text).verdict).toBe("stop"));

  it.each([
    "123456 is your OTP for login. Do not share it with anyone. - HDFC Bank",
    "Never share your OTP, PIN or CVV with anyone. SBI never asks for it. https://sbi.bank.in",
    "Rs.500 debited from a/c XX1234 on 24-12-26. Not you? Call 18001234",
    "Your parcel will be delivered today by 6 pm.",
    "Hi beta, dinner at 8? Papa is bringing sweets.",
    "Your electricity bill of Rs 1,240 is due on 5 Jan. Pay in the official app.",
  ])("finds no signs: %s", (text) => expect(checkMessage(text)).toMatchObject({ verdict: "no_signs", flags: [] }));

  it("does not let safety advice hide a real request", () => {
    expect(checkMessage("Do not share OTP with others. Send the OTP to me only.").verdict).toBe("stop");
  });
  it("quotes the words behind a flag", () => {
    expect(checkMessage("you are under DIGITAL ARREST").flags[0]?.quote).toBe("DIGITAL ARREST");
  });
});

describe("redact", () => {
  it("masks phone numbers, accounts and UPI IDs", () => {
    const out = redact("Call +91 98765 43210, pay raju.k@okaxis, account 123456789012");
    expect(out).not.toMatch(/98765|raju|123456789/);
    expect(out).toContain("ending 210");
  });
});

describe("plan", () => {
  it("puts hanging up and 1930 first", () => {
    expect(buildPlan(paid).slice(0, 2).map((step) => step.id)).toEqual(["hang_up", "call_1930"]);
  });
  it("does not send people who paid nothing to 1930", () => {
    expect(buildPlan({ ...paid, method: "nothing_paid", amountInr: 0 }).map((step) => step.id)).not.toContain("call_1930");
  });
});

describe("Desk", () => {
  const now = (): number => Date.UTC(2026, 11, 25, 12);
  it("refuses bad input and changes nothing", () => {
    const desk = new Desk(null, now);
    expect(desk.startPlan({ ...paid, amountInr: 0 }).ok).toBe(false);
    expect(desk.addEntry("note", "  ").ok).toBe(false);
    expect(desk.prepareDocuments("en").ok).toBe(false);
    expect(desk.getState().version).toBe(0);
  });
  it("writes a complaint with full details but masks them for the assistant", () => {
    const desk = new Desk(null, now);
    desk.startPlan(paid);
    desk.addEntry("upi_id", "thief.99@okbank");
    const result = desk.prepareDocuments("en");
    expect(result.ok && result.documents.complaint).toContain("thief.99@okbank");
    expect(result.ok && result.documents.complaint).toContain("₹50,000");
    expect(JSON.stringify(desk.safeView())).not.toContain("thief.99");
  });
  it("refuses to clear a case that changed", () => {
    const desk = new Desk(null, now);
    desk.addEntry("note", "called at noon");
    const seen = desk.getState().version;
    desk.addEntry("note", "called again");
    expect(desk.clear(seen).ok).toBe(false);
    expect(desk.clear(desk.getState().version).ok).toBe(true);
    expect(desk.getState().entries).toHaveLength(0);
  });
});

describe("extractDetails", () => {
  const now = new Date(2026, 11, 25, 18).getTime();
  it.each([
    ["Rs.50,000.00 debited from A/c XX1234 on 25-12-26 by UPI Ref 636012345678 to thief@okaxis. Avl Bal Rs 1,02,400 -SBI", 50000, "upi", ["636012345678", "thief@okaxis"]],
    ["INR 1,25,000 transferred via IMPS on 24/12/2026 14:32. Txn ID AXIS98765432101. A/c 123456789012 IFSC HDFC0001234", 125000, "bank", ["AXIS98765432101", "123456789012", "IFSC HDFC0001234"]],
    ["Avl Bal Rs 9,000. Paid Rs 700 at shop with debit card", 700, "card", []],
    ["maine 2 lakh bhej diye 98765 43210 ko phonepe se", 200000, "upi", ["9876543210"]],
  ] as const)("reads %s", (text, amount, method, values) => {
    const found = extractDetails(text, now);
    expect(found).toMatchObject({ amountInr: amount, method });
    expect(found.entries.map((entry) => entry.value)).toEqual(values);
  });
  it("reads the date and time", () => {
    expect(extractDetails("paid Rs 5 on 24/12/2026 02:32 pm", now).happenedAt).toBe(new Date(2026, 11, 24, 14, 32).toISOString());
    expect(extractDetails("paid Rs 5 on 45/13/2026", now).happenedAt).toBeNull();
  });
  it("states a clock time only when the message has one", () => {
    const desk = new Desk(null, () => now);
    desk.autofill("Rs 900 debited on 24/12/2026 02:32 pm");
    const made = desk.prepareDocuments("en");
    expect(made.ok && made.documents.complaint).toMatch(/2:32/);
  });
  it("does not take a balance or an OTP", () => {
    expect(extractDetails("Avl Bal: Rs 9,000. 482913 is your OTP", now)).toMatchObject({ amountInr: null, entries: [] });
  });
  it("fills the case and all four documents", () => {
    const desk = new Desk(null, () => now);
    desk.setPerson({ name: "Asha Rao", phone: "9000000001", bank: "SBI" });
    expect(desk.autofill("Rs.50,000 debited on 25-12-26 by UPI Ref 636012345678 to thief@okaxis")).toMatchObject({ ok: true, added: 2, planMade: true });
    const made = desk.prepareDocuments("en");
    if (!made.ok) throw new Error(made.reason);
    for (const kind of ["complaint", "bank_letter", "call_script"] as const) expect(made.documents[kind]).toMatch(/₹50,000[^]*636012345678|636012345678[^]*₹50,000/);
    expect(made.documents.complaint).toMatch(/25 December 2026\./);
    expect(made.documents.complaint).not.toMatch(/\d:\d\d| [ap]m\b/);
    expect(made.documents.family_alert).not.toMatch(/Asha|50,000|636012345678/);
    expect(JSON.stringify(desk.safeView())).not.toMatch(/Asha|9000000001|636012345678|thief@/);
  });
  it("refuses text with nothing in it", () => expect(new Desk(null, () => now).autofill("hello there").ok).toBe(false));
});

describe("readPaymentLink", () => {
  it("says where the money goes", () => {
    expect(readPaymentLink("upi://pay?pa=x%40okaxis&pn=Army%20Officer&am=5000")).toMatchObject({ payee: "x@okaxis", name: "Army Officer", amountInr: 5000, collects: false });
    expect(readPaymentLink("upi://mandate?pa=x@ybl")?.collects).toBe(true);
    expect(readPaymentLink("https://example.com")).toBeNull();
  });
});

describe("official links", () => {
  it.each(["http://sbi.co.in.evil.top/kyc", "https://gov.in-pay.com/x", "https://hdfcbank.com@evil.top"])("does not trust %s", (link) => {
    expect(checkMessage(`Your account is blocked, verify now ${link}`).verdict).toBe("stop");
  });
  it("names the scam type", () => expect(checkMessage("You are under digital arrest, stay on Skype").type?.id).toBe("digital_arrest"));
});
