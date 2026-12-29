import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import rawOrders from "@/data/orders.json";
import { seedOrders } from "@/db/seed-orders";
import { createTestDatabase } from "@/db/test-database";
import type { ImportedOrder } from "@/lib/import-order";

const actions = ["advance", "hold", "unhold"] as const;
type Action = (typeof actions)[number];
type Handler = (typeof import("./[reference]/hold/route"))["POST"];

let testDatabase: ReturnType<typeof createTestDatabase>;
let db: (typeof import("@/db"))["db"];
let routes: Record<Action, Handler>;

beforeAll(async () => {
  testDatabase = createTestDatabase();
  // Set the address BEFORE loading the routes, so they open the test database.
  vi.stubEnv("PAPERTRAIL_DATABASE_URL", testDatabase.url);
  ({ db } = await import("@/db"));
  routes = {
    advance: (await import("./[reference]/advance/route")).POST,
    hold: (await import("./[reference]/hold/route")).POST,
    unhold: (await import("./[reference]/unhold/route")).POST,
  };
}, 60_000);

// Every test starts with fresh sample orders.
beforeEach(async () => {
  await db.historyEntry.deleteMany();
  await db.order.deleteMany();
  await seedOrders(db, rawOrders as ImportedOrder[]);
});

afterAll(async () => {
  await db?.$disconnect();
  testDatabase?.remove();
});

async function call(action: Action, reference: string, body: unknown) {
  const request = new Request(`http://test/api/orders/${reference}/${action}`, {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  const response = await routes[action](request, {
    params: Promise.resolve({ reference }),
  });
  return { status: response.status, body: await response.json() };
}

function read(reference: string) {
  return db.order.findUniqueOrThrow({
    where: { reference },
    include: { history: { orderBy: { id: "asc" } } },
  });
}

const staffName = "Asha";

describe("allowed changes save the order and one history row", () => {
  test("advance", async () => {
    const started = Date.now();
    const result = await call("advance", "PT-1003", {
      staffName: "  Asha ",
      expectedStage: "RECEIVED",
    });
    expect(result.status).toBe(200);

    const order = await read("PT-1003");
    expect(order).toMatchObject({ stage: "DOCS_CHECKED", stageSince: "2027-01-11" });
    expect(order.history).toHaveLength(2); // the import, then this change
    expect(order.history[1]).toMatchObject({
      what: "Moved from RECEIVED to DOCS_CHECKED",
      changedBy: "Asha",
    });
    expect(order.history[1].changedAt.getTime()).toBeGreaterThanOrEqual(started);
    expect(order.history[1].changedAt.getTime()).toBeLessThanOrEqual(Date.now());
  });

  test("hold, then unhold", async () => {
    await call("hold", "PT-1001", { staffName, reason: "Missing form" });
    expect(await read("PT-1001")).toMatchObject({
      stage: "ON_HOLD",
      heldFrom: "SUBMITTED",
      holdReason: "Missing form",
    });

    await call("unhold", "PT-1001", { staffName });
    const order = await read("PT-1001");
    expect(order).toMatchObject({
      stage: "SUBMITTED",
      heldFrom: null,
      holdReason: null,
    });
    expect(order.history.map((row) => row.what)).toEqual([
      "Imported at stage SUBMITTED",
      "Put on hold from SUBMITTED: Missing form",
      "Taken off hold, back to SUBMITTED",
    ]);
  });

  test("PT-1009 can be taken off hold without a recorded reason", async () => {
    expect((await call("unhold", "PT-1009", { staffName })).status).toBe(200);
    expect((await read("PT-1009")).stage).toBe("DOCS_CHECKED");
  });
});

describe("refused changes leave the order and history untouched", () => {
  const reason = "Test";
  test.each<[string, Action, string, unknown, number]>([
    ["hold a delivered order", "hold", "PT-1005", { staffName, reason }, 409],
    ["hold twice", "hold", "PT-1004", { staffName, reason }, 409],
    ["hold with a blank reason", "hold", "PT-1001", { staffName, reason: " " }, 400],
    ["hold without a staff name", "hold", "PT-1001", { reason }, 400],
    ["unhold an order not on hold", "unhold", "PT-1001", { staffName }, 409],
    ["unhold without a staff name", "unhold", "PT-1004", {}, 400],
    ["advance a delivered order", "advance", "PT-1005", { staffName, expectedStage: "DELIVERED" }, 409],
    ["advance an order on hold", "advance", "PT-1004", { staffName, expectedStage: "ON_HOLD" }, 409],
    ["advance from the wrong stage", "advance", "PT-1003", { staffName, expectedStage: "SUBMITTED" }, 409],
    ["advance without an expected stage", "advance", "PT-1003", { staffName }, 400],
    ["advance with a blank staff name", "advance", "PT-1003", { staffName: " ", expectedStage: "RECEIVED" }, 400],
    ["send broken JSON", "hold", "PT-1001", "{oops", 400],
  ])("%s", async (_name, action, reference, body, status) => {
    const before = await read(reference);
    const result = await call(action, reference, body);
    expect(result.status).toBe(status);
    expect(result.body.error).toEqual(expect.any(String));
    expect(await read(reference)).toEqual(before);
  });

  test.each(actions)("%s an unknown order", async (action) => {
    const body = { staffName, reason, expectedStage: "RECEIVED" };
    expect((await call(action, "PT-9999", body)).status).toBe(404);
  });
});

test("a double click moves the order only one step", async () => {
  const body = { staffName, expectedStage: "RECEIVED" };
  const results = await Promise.all([
    call("advance", "PT-1003", body),
    call("advance", "PT-1003", body),
  ]);
  expect(results.map((r) => r.status).sort()).toEqual([200, 409]);

  const order = await read("PT-1003");
  expect(order.stage).toBe("DOCS_CHECKED");
  expect(order.history).toHaveLength(2);
});

test("if the history row cannot be saved, the order does not change", async () => {
  const before = await read("PT-1003");
  // Make the database refuse new history rows for this test only.
  await db.$executeRawUnsafe(
    `CREATE TRIGGER refuse_history BEFORE INSERT ON "HistoryEntry"
     BEGIN SELECT RAISE(ABORT, 'refused by test'); END`,
  );
  try {
    await expect(
      call("advance", "PT-1003", { staffName, expectedStage: "RECEIVED" }),
    ).rejects.toThrow();
  } finally {
    await db.$executeRawUnsafe("DROP TRIGGER refuse_history");
  }
  expect(await read("PT-1003")).toEqual(before);
});
