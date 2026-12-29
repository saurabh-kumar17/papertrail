import type { Service } from "./deadlines";
import { formatLongDate } from "./format-time";
import type { OrderStage } from "./stages";

const SERVICE_NAMES: Record<Service, string> = {
  POLICE_CERT: "Police certificate",
  APOSTILLE: "Apostille",
  FINGERPRINT: "Fingerprinting",
};

const STAGE_DESCRIPTIONS: Record<OrderStage, string> = {
  RECEIVED: "We have received your order and will check your documents next.",
  DOCS_CHECKED: "We have checked your documents and are getting ready to submit them.",
  SUBMITTED: "We have submitted your documents and are waiting for the result.",
  ISSUED: "Your document has been issued and we are getting it ready for delivery.",
  DELIVERED: "Your order has been delivered.",
  ON_HOLD: "We are waiting on something and will be in touch.",
};

/** Everything a customer is allowed to see. Nothing else may be added by accident. */
export type CustomerStatus = {
  service: string;
  description: string;
  lastChanged: string;
};

export function customerStatus(order: {
  service: Service;
  stage: OrderStage;
  stageSince: string;
}): CustomerStatus {
  // Name each field. Never copy the whole order here with "...order".
  return {
    service: SERVICE_NAMES[order.service],
    description: STAGE_DESCRIPTIONS[order.stage],
    lastChanged: formatLongDate(order.stageSince),
  };
}
