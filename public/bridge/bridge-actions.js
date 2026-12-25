// What any other agent site may read from this one. None of it depends on a visitor's case.
import { checkAction, claimsAction, contactsAction, paymentLinkAction } from "../shared-reads.js";

export function registerActions(actions) {
  for (const action of [checkAction(), claimsAction(), contactsAction(), paymentLinkAction()]) {
    actions.register({ ...action, availability: "bridge", callerOrigins: ["*"] });
  }
}
