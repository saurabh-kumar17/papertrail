import { afterAll, beforeAll, expect, test, vi } from "vitest";
import rawOrders from "@/data/orders.json";
import { seedOrders } from "@/db/seed-orders";
import { createTestDatabase } from "@/db/test-database";
import type { ImportedOrder } from "@/lib/import-order";

let testDatabase: ReturnType<typeof createTestDatabase>;
let db: (typeof import("@/db"))["db"];
let POST: (typeof import("./route"))["POST"];

beforeAll(async () => {
  testDatabase = createTestDatabase();
  // Set the address BEFORE loading the route, so it opens the test database.
  vi.stubEnv("PAPERTRAIL_DATABASE_URL", testDatabase.url);
  ({ db } = await import("@/db"));
  ({ POST } = await import("./route"));
  await seedOrders(db, rawOrders as ImportedOrder[]);
}, 60_000);

afterAll(async () => {
  await db?.$disconnect();
  testDatabase?.remove();
});

async function check(body: unknown) {
  const response = await POST(
    new Request("http://test/api/status", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
  return { status: response.status, body: await response.json() };
}

// toEqual fails if there is any extra field, so these also prove nothing leaks.
test("returns only the service, description and date", async () => {
  expect(await check({ reference: "PT-1001", email: "asha.menon@example.com" })).toEqual({
    status: 200,
    body: {
      service: "Police certificate",
      description: "We have submitted your documents and are waiting for the result.",
      lastChanged: "30 December 2026",
    },
  });
});

test("every order returns exactly the same three fields", async () => {
  for (const { reference, email } of rawOrders) {
    const result = await check({ reference, email });
    expect(result.status).toBe(200);
    expect(Object.keys(result.body)).toEqual(["service", "description", "lastChanged"]);
  }
});

test("a hold does not reveal the reason, the stage or the staff name", async () => {
  await db.order.update({
    where: { reference: "PT-1004" },
    data: { history: { create: { what: "Secret note", changedBy: "Secret staff" } } },
  });
  expect(await check({ reference: "PT-1004", email: "lucas.pereira@example.com" })).toEqual({
    status: 200,
    body: {
      service: "Police certificate",
      description: "We are waiting on something and will be in touch.",
      lastChanged: "6 January 2027",
    },
  });
});

test("a wrong reference and a wrong email get the same answer", async () => {
  const wrongReference = await check({ reference: "PT-9999", email: "asha.menon@example.com" });
  const wrongEmail = await check({ reference: "PT-1001", email: "wrong@example.com" });
  // A real reference and a real email, but from two different orders.
  const mixed = await check({ reference: "PT-1001", email: "daniel.okoro@example.com" });

  expect(wrongReference).toEqual({
    status: 404,
    body: { error: "We could not find an order with that reference and email." },
  });
  expect(wrongEmail).toEqual(wrongReference);
  expect(mixed).toEqual(wrongReference);
});

test("ignores spaces and capital letters", async () => {
  const result = await check({ reference: " pt-1003 ", email: "  MEI.Tanaka@Example.com " });
  expect(result.status).toBe(200);
});

test.each([
  ["no reference", { email: "asha.menon@example.com" }],
  ["no email", { reference: "PT-1001" }],
  ["blank email", { reference: "PT-1001", email: "  " }],
  ["email that is not text", { reference: "PT-1001", email: { not: "" } }],
  ["broken JSON", "{oops"],
])("refuses %s", async (_name, body) => {
  expect((await check(body)).status).toBe(400);
});
