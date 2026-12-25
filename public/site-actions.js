// The assistant's actions. Each one wraps the method the page's own buttons use.
import { KIND_LABELS, MAX_ENTRY_LENGTH, MAX_MESSAGE, METHOD_LABELS, desk } from "./assets/core.js";
import { CHECK_DESCRIPTION, claimsAction, contactsAction, describeCheck, messageInput, paymentLinkAction } from "./shared-reads.js";

const object = (properties, required = Object.keys(properties)) => ({ type: "object", additionalProperties: false, required, properties });

export function registerActions(actions) {
  actions.register(claimsAction());
  actions.register(contactsAction());
  actions.register(paymentLinkAction());
  actions.register({
    name: "check_message",
    description: `${CHECK_DESCRIPTION} Also shows the result on the page.`,
    effect: "write",
    inputSchema: messageInput,
    execute: (args) => {
      const result = desk.check(args.message);
      return result.ok ? describeCheck(result.check) : result;
    },
  });
  actions.register({
    name: "get_desk_state",
    description: "Read the visitor's current case: its version, the last checked message, the recovery steps and which are done, and the case details. Numbers and IDs are masked. Read it again in each turn that needs it.",
    effect: "read",
    inputSchema: object({}),
    execute: () => desk.safeView(),
  });
  actions.register({
    name: "start_recovery_plan",
    description: "Make the ordered recovery steps and show them on the page. Replaces an earlier plan. Ask for the payment method, amount and rough time if you do not have them.",
    effect: "write",
    inputSchema: object({
      method: { type: "string", enum: Object.keys(METHOD_LABELS), description: "How the money was paid. nothing_paid if no money went." },
      amountInr: { type: "number", minimum: 0, maximum: 1e10, description: "Rupees lost. 0 only for nothing_paid." },
      minutesAgo: { type: "integer", minimum: 0, maximum: 5256000, description: "About how many minutes ago it happened." },
      onCall: { type: "boolean", description: "True if the scammer is still on the phone." },
      sharedAccess: { type: "boolean", description: "True if the visitor shared an OTP, a password or their screen." },
    }),
    execute: (args) => {
      const result = desk.startPlan(args);
      return result.ok ? { ok: true, ...desk.safeView() } : result;
    },
  });
  actions.register({
    name: "add_case_detail",
    description: "Add one detail the visitor gave to the case file on the page. Never add an OTP, PIN or password. Returns the masked case.",
    effect: "write",
    inputSchema: object({
      kind: { type: "string", enum: Object.keys(KIND_LABELS), description: "What kind of detail it is." },
      value: { type: "string", minLength: 1, maxLength: MAX_ENTRY_LENGTH, description: "The detail exactly as the visitor gave it." },
    }),
    execute: (args) => {
      const result = desk.addEntry(args.kind, args.value);
      return result.ok ? { ok: true, version: desk.getState().version, caseDetails: desk.safeView().caseDetails } : result;
    },
  });
  actions.register({
    name: "fill_case_from_text",
    description: "Fill the case from the bank SMS or payment message the visitor pasted: amount, time, payment method, transaction IDs, UPI IDs, numbers and links. Makes the recovery plan if an amount is found. Only for proof of a payment that was made, never for a message that demands money.",
    effect: "write",
    inputSchema: object({ text: { type: "string", minLength: 1, maxLength: MAX_MESSAGE, description: "The exact text of the bank SMS or payment message." } }),
    execute: (args) => {
      const result = desk.autofill(args.text);
      if (!result.ok) return result;
      const { found, added, planMade } = result;
      return { ok: true, amountInr: found.amountInr, method: found.method, happenedAt: found.happenedAt, clockTimeKnown: found.happenedAt !== null && !found.dateOnly, detailsAdded: added, planMade, askVisitorToCheck: true };
    },
  });
  actions.register({
    name: "write_documents",
    description: "Write four drafts on the page from the plan and the case file: police complaint, letter to the bank, what to say on 1930, and a warning for family. Nothing is sent or filed: the visitor does that.",
    effect: "write",
    inputSchema: object({ language: { type: "string", enum: ["en", "hi"], description: "en for English, hi for Hindi." } }),
    execute: (args) => {
      const result = desk.prepareDocuments(args.language);
      return result.ok ? { ok: true, shownOnPage: Object.keys(result.documents), filed: false } : result;
    },
  });
  actions.register({
    name: "clear_case",
    description: "Clear the whole case from the page, only when the visitor asks. The browser asks them to confirm. First read website_get_desk_state in this turn for the version.",
    effect: "irreversible",
    inputSchema: object({ expectedVersion: { type: "integer", minimum: 0, description: "The version from website_get_desk_state in this turn." } }),
    execute: (args) => desk.clear(args.expectedVersion),
  });
}
