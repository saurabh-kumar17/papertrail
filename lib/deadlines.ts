import { addWorkingDays } from "./dates";
import type { OrderStage } from "./stages";

export const TARGET_DAYS = {
  POLICE_CERT: 10,
  APOSTILLE: 7,
  FINGERPRINT: 3,
} as const;

export type Service = keyof typeof TARGET_DAYS;
export type Lateness = "LATE" | "AT_RISK" | "ON_TRACK" | "DELIVERED";

export const AT_RISK_DAYS = 2;

export function dueDate(service: Service, receivedOn: string): string {
  return addWorkingDays(receivedOn, TARGET_DAYS[service]);
}

type DeadlineInput = {
  service: Service;
  receivedOn: string;
  stage: OrderStage;
};

// YYYY-MM-DD strings sort in date order, so < and > compare them correctly.
export function latenessStatus(order: DeadlineInput, today: string): Lateness {
  if (order.stage === "DELIVERED") return "DELIVERED";

  const due = dueDate(order.service, order.receivedOn);
  if (due < today) return "LATE";
  if (due <= addWorkingDays(today, AT_RISK_DAYS)) return "AT_RISK";
  return "ON_TRACK";
}

/**
 * A separate warning: it never changes LATE or AT_RISK.
 * True when our due date is after the customer's date, or that date has passed.
 */
export function willMissNeededBy(
  order: DeadlineInput & { neededBy: string | null },
  today: string,
): boolean {
  if (order.neededBy === null || order.stage === "DELIVERED") return false;
  return (
    dueDate(order.service, order.receivedOn) > order.neededBy ||
    today > order.neededBy
  );
}
