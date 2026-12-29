import { dueDate, latenessStatus, willMissNeededBy } from "./deadlines";
import type { Lateness, Service } from "./deadlines";
import { possibleDuplicates } from "./duplicates";
import { STAGES } from "./stages";
import type { OrderStage, StageState } from "./stages";

type OrderInput = StageState & {
  reference: string;
  email: string;
  service: Service;
  receivedOn: string;
  neededBy: string | null;
};

export type Label =
  | "Late"
  | "At risk"
  | "On hold"
  | "Possible duplicate"
  | "Will miss needed-by";

/**
 * Adds the due date, status and labels to each order. Pass in ALL orders and
 * filter afterwards, otherwise a duplicate could lose its matching partner.
 */
export function addLabels<Order extends OrderInput>(orders: Order[], today: string) {
  const duplicates = possibleDuplicates(orders);

  return orders.map((order) => {
    const lateness = latenessStatus(order, today);
    const labels: Label[] = [];
    if (lateness === "LATE") labels.push("Late");
    if (lateness === "AT_RISK") labels.push("At risk");
    if (order.stage === "ON_HOLD") labels.push("On hold");
    if (duplicates.has(order.reference)) labels.push("Possible duplicate");
    if (willMissNeededBy(order, today)) labels.push("Will miss needed-by");
    return { ...order, due: dueDate(order.service, order.receivedOn), lateness, labels };
  });
}

export const STAGE_FILTERS: OrderStage[] = [...STAGES, "ON_HOLD"];
export const LATENESS_FILTERS: Lateness[] = ["LATE", "AT_RISK"];

export type Filters = { stage?: OrderStage; lateness?: Lateness };

/** Reads filters from the web address. Anything unknown means "show all". */
export function readFilters(query: Record<string, string | string[] | undefined>): Filters {
  return {
    stage: STAGE_FILTERS.find((stage) => stage === query.stage),
    lateness: LATENESS_FILTERS.find((lateness) => lateness === query.lateness),
  };
}

export function filterOrders<Order extends { stage: OrderStage; lateness: Lateness }>(
  orders: Order[],
  filters: Filters,
): Order[] {
  return orders.filter(
    (order) =>
      (!filters.stage || order.stage === filters.stage) &&
      (!filters.lateness || order.lateness === filters.lateness),
  );
}
