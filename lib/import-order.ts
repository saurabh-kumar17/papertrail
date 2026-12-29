import { assertDate } from "./dates";
import type { Service } from "./deadlines";
import type { StageState } from "./stages";

export type ImportedOrder = StageState & {
  reference: string;
  customerName: string;
  email: string;
  service: Service;
  receivedOn: string;
  stageSince: string;
  neededBy: string | null;
};

export function cleanEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Tidies the email and refuses bad dates. A missing hold reason stays null. */
export function cleanOrder(order: ImportedOrder): ImportedOrder {
  assertDate(order.receivedOn);
  assertDate(order.stageSince);
  if (order.neededBy !== null) assertDate(order.neededBy);
  return { ...order, email: cleanEmail(order.email) };
}
