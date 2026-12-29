import type { MoveResult, StageState } from "../lib/stages";
import { TODAY } from "../lib/today";
import { db } from "./index";

type Change = {
  reference: string;
  staffName: string;
  /** A rule from lib/stages.ts that allows or refuses the change. */
  rule: (current: StageState) => MoveResult;
  /** The text saved in the history row. */
  describe: (before: StageState, after: StageState) => string;
};

/** Reads the order, checks the rule, then saves the order and its history. */
export async function changeOrder(change: Change): Promise<Response> {
  // Everything in here is one transaction: it all saves, or none of it does.
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { reference: change.reference },
    });
    if (!order) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }

    const result = change.rule(order);
    if (!result.ok) {
      return Response.json({ error: result.error }, { status: 409 });
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        ...result.state,
        stageSince: TODAY,
        history: {
          create: {
            what: change.describe(order, result.state),
            changedBy: change.staffName,
          },
        },
      },
    });
    return Response.json({ order: updated });
  });
}
