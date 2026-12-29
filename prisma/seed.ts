import orders from "../data/orders.json";
import { createDb } from "../db/client";
import { seedOrders } from "../db/seed-orders";
import { DATABASE_URL } from "../db/url";
import type { ImportedOrder } from "../lib/import-order";

async function main() {
  const db = createDb(DATABASE_URL);
  try {
    // Prisma refuses any service or stage that is not in the schema.
    const added = await seedOrders(db, orders as ImportedOrder[]);
    console.log(`Seed: ${added} added, ${orders.length - added} already there.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
