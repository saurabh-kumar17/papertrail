import { afterAll, beforeAll, expect, test } from "vitest";
import rawOrders from "../data/orders.json";
import type { PrismaClient } from "../generated/prisma/client";
import { possibleDuplicates } from "../lib/duplicates";
import type { ImportedOrder } from "../lib/import-order";
import { createDb } from "./client";
import { seedOrders } from "./seed-orders";
import { createTestDatabase } from "./test-database";

const orders = rawOrders as ImportedOrder[];
let testDatabase: ReturnType<typeof createTestDatabase>;
let db: PrismaClient;

const testStarted = Date.now();

beforeAll(async () => {
  testDatabase = createTestDatabase();
  db = createDb(testDatabase.url);
  await seedOrders(db, orders);
}, 60_000);

afterAll(async () => {
  await db?.$disconnect();
  testDatabase?.remove();
});

test("imports every order with one history row each", async () => {
  const saved = await db.order.findMany({ include: { history: true } });
  expect(saved).toHaveLength(12);
  for (const order of saved) {
    expect(order.history).toHaveLength(1);
    expect(order.history[0]).toMatchObject({
      what: `Imported at stage ${order.stage}`,
      changedBy: "import",
    });
    // The real time, not the fixed "today".
    const changedAt = order.history[0].changedAt.getTime();
    expect(changedAt).toBeGreaterThanOrEqual(testStarted);
    expect(changedAt).toBeLessThanOrEqual(Date.now());
  }
});

test("trims and lowercases emails", async () => {
  const order = await db.order.findUnique({ where: { reference: "PT-1003" } });
  expect(order?.email).toBe("mei.tanaka@example.com");
});

test("keeps PT-1009's missing hold reason as null", async () => {
  const order = await db.order.findUnique({ where: { reference: "PT-1009" } });
  expect(order).toMatchObject({
    stage: "ON_HOLD",
    heldFrom: "DOCS_CHECKED",
    holdReason: null,
  });
});

test("keeps PT-1007 and PT-1008, flagged as possible duplicates", async () => {
  const flagged = possibleDuplicates(await db.order.findMany());
  expect(flagged).toEqual(new Set(["PT-1007", "PT-1008"]));
});

test("seeding again keeps later changes and history", async () => {
  await db.order.update({
    where: { reference: "PT-1001" },
    data: {
      stage: "ISSUED",
      history: {
        create: { what: "Moved", changedBy: "test" },
      },
    },
  });
  const before = await db.order.findMany({ include: { history: true } });

  expect(await seedOrders(db, orders)).toBe(0);
  expect(await db.order.findMany({ include: { history: true } })).toEqual(before);
});

test("a bad order cancels the whole seed", async () => {
  const good = { ...orders[0], reference: "NEW-1" };
  const bad = { ...orders[0], reference: "NEW-2", service: "OTHER" };
  await expect(seedOrders(db, [good, bad as ImportedOrder])).rejects.toThrow();
  expect(await db.order.count({ where: { reference: "NEW-1" } })).toBe(0);
});
