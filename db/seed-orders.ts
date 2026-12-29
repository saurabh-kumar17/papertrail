import type { PrismaClient } from "../generated/prisma/client";
import { cleanOrder } from "../lib/import-order";
import type { ImportedOrder } from "../lib/import-order";
import { TODAY } from "../lib/today";

/**
 * Adds orders that are not in the database yet. Existing orders are left
 * completely alone, so running this again never undoes changes or history.
 */
export async function seedOrders(
  db: PrismaClient,
  orders: ImportedOrder[],
): Promise<number> {
  const cleaned = orders.map(cleanOrder);

  // One transaction: either every new order and its history is saved, or none.
  return db.$transaction(async (tx) => {
    let added = 0;
    for (const order of cleaned) {
      const existing = await tx.order.findUnique({
        where: { reference: order.reference },
      });
      if (existing) continue;

      await tx.order.create({
        data: {
          ...order,
          history: {
            create: {
              what: `Imported at stage ${order.stage}`,
              changedOn: TODAY,
              changedBy: "import",
            },
          },
        },
      });
      added++;
    }
    return added;
  });
}
