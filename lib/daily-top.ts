import { addWorkingDays } from "./dates";
import { AT_RISK_DAYS, dueDate } from "./deadlines";
import type { Service } from "./deadlines";
import type { OrderStage } from "./stages";

type OrderInput = {
  reference: string;
  service: Service;
  receivedOn: string;
  neededBy: string | null;
  stage: OrderStage;
};

// Lower numbers are worked on first.
const CAN_BE_SAVED = 1;
const ALREADY_PASSED = 2;
const LATER = 3;

/** Splits orders into the ones to work on today, and the ones on hold. */
export function dailyTop<Order extends OrderInput>(
  orders: Order[],
  today: string,
  limit = 10,
) {
  const lastSaveDay = addWorkingDays(today, AT_RISK_DAYS);

  const ranked = orders
    .filter((order) => order.stage !== "DELIVERED")
    .map((order) => {
      const due = dueDate(order.service, order.receivedOn);
      // The deadline is whichever date comes first.
      const customerDateIsFirst = order.neededBy !== null && order.neededBy < due;
      const deadline = customerDateIsFirst ? order.neededBy! : due;

      let group = LATER;
      if (deadline < today) group = ALREADY_PASSED;
      else if (deadline <= lastSaveDay) group = CAN_BE_SAVED;

      const reason = describe(group, deadline, customerDateIsFirst, today);
      return { ...order, deadline, group, reason };
    })
    .sort(
      (a, b) =>
        a.group - b.group ||
        compareText(a.deadline, b.deadline) ||
        // No needed-by date goes last: "9999" is later than any real date.
        compareText(a.neededBy ?? "9999", b.neededBy ?? "9999") ||
        compareText(a.receivedOn, b.receivedOn) ||
        compareText(a.reference, b.reference),
    );

  const workable = ranked.filter((order) => order.stage !== "ON_HOLD");
  return {
    picks: workable.slice(0, limit),
    workableCount: workable.length,
    onHold: ranked.filter((order) => order.stage === "ON_HOLD"),
  };
}

function describe(
  group: number,
  deadline: string,
  customerDateIsFirst: boolean,
  today: string,
): string {
  const what = customerDateIsFirst ? "customer needs it" : "due";
  const when = deadline === today ? "today" : `by ${deadline}`;
  if (group === CAN_BE_SAVED) return `Can still be saved: ${what} ${when}.`;
  if (group === ALREADY_PASSED) {
    return customerDateIsFirst
      ? `Deadline passed: customer needed it by ${deadline}.`
      : `Deadline passed: was due by ${deadline}.`;
  }
  return `Next in line: ${what} ${when}.`;
}

// YYYY-MM-DD dates sort correctly as plain text.
function compareText(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}
