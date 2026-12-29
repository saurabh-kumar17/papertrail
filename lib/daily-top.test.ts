import { describe, expect, test } from "vitest";
import rawOrders from "../data/orders.json";
import { dailyTop } from "./daily-top";
import type { ImportedOrder } from "./import-order";
import type { OrderStage } from "./stages";
import { TODAY } from "./today"; // Monday 2027-01-11

// Due 2027-01-25, so a neededBy before that sets the deadline.
function order(reference: string, neededBy: string | null = null) {
  return {
    reference,
    service: "POLICE_CERT" as const,
    receivedOn: "2027-01-11",
    neededBy,
    stage: "RECEIVED" as OrderStage,
  };
}

// Due 2027-01-13.
function fingerprint(reference: string, neededBy: string | null = null) {
  return {
    ...order(reference, neededBy),
    service: "FINGERPRINT" as const,
    receivedOn: "2027-01-08",
  };
}

function ranking(orders: Parameters<typeof dailyTop>[0]) {
  return dailyTop(orders, TODAY).picks.map((pick) => pick.reference);
}

describe("groups", () => {
  test("saveable first, then passed, then everything else", () => {
    const orders = [
      order("LATER", "2027-01-14"),
      order("PASSED", "2027-01-08"),
      order("SAVE", "2027-01-13"),
    ];
    expect(ranking(orders)).toEqual(["SAVE", "PASSED", "LATER"]);
  });

  test("inside each group, the earliest deadline comes first", () => {
    const orders = [
      order("LATER-2", "2027-01-20"),
      order("LATER-1", "2027-01-14"),
      order("PASSED-2", "2027-01-08"),
      order("PASSED-1", "2026-12-20"),
      order("SAVE-2", "2027-01-13"),
      order("SAVE-1", "2027-01-11"),
    ];
    expect(ranking(orders)).toEqual([
      "SAVE-1", "SAVE-2", "PASSED-1", "PASSED-2", "LATER-1", "LATER-2",
    ]);
  });

  test("the 2 working days skip the weekend", () => {
    // From Friday 8 Jan, the last day that can be saved is Tuesday 12 Jan.
    const orders = [
      order("WED", "2027-01-13"),
      order("PASSED", "2027-01-07"),
      order("TUE", "2027-01-12"),
    ];
    const { picks } = dailyTop(orders, "2027-01-08");
    expect(picks.map((pick) => pick.reference)).toEqual(["TUE", "PASSED", "WED"]);
  });
});

test("the deadline is the earlier of due date and neededBy", () => {
  const { picks } = dailyTop(
    [fingerprint("DUE-FIRST", "2027-01-29"), fingerprint("NEEDED-FIRST", "2027-01-12")],
    TODAY,
  );
  expect(picks.map((pick) => [pick.reference, pick.deadline])).toEqual([
    ["NEEDED-FIRST", "2027-01-12"],
    ["DUE-FIRST", "2027-01-13"],
  ]);
});

describe("ties", () => {
  test("1. earlier neededBy first, and no neededBy last", () => {
    const orders = [
      fingerprint("NONE"),
      fingerprint("LATE", "2027-01-15"),
      fingerprint("EARLY", "2027-01-14"),
    ];
    expect(ranking(orders)).toEqual(["EARLY", "LATE", "NONE"]);
  });

  test("2. then earlier received date", () => {
    const orders = [
      { ...order("A", "2027-01-12"), receivedOn: "2027-01-08" },
      { ...order("B", "2027-01-12"), receivedOn: "2027-01-07" },
    ];
    expect(ranking(orders)).toEqual(["B", "A"]);
  });

  test("3. then reference", () => {
    expect(ranking([order("B"), order("A")])).toEqual(["A", "B"]);
  });
});

test("picks the right 10 out of 40 open orders", () => {
  const many = (count: number, name: string, neededBy: string) =>
    Array.from({ length: count }, (_, i) =>
      order(`${name}-${String(i).padStart(2, "0")}`, neededBy),
    );
  const orders = [
    ...many(28, "LATER", "2027-01-20"),
    ...many(8, "PASSED", "2027-01-05"),
    ...many(4, "SAVE", "2027-01-12"),
    { ...order("HELD", "2027-01-11"), stage: "ON_HOLD" as const },
    { ...order("DONE", "2027-01-11"), stage: "DELIVERED" as const },
  ];
  const result = dailyTop(orders, TODAY);

  expect(result.workableCount).toBe(40);
  expect(result.picks.map((pick) => pick.reference)).toEqual([
    "SAVE-00", "SAVE-01", "SAVE-02", "SAVE-03",
    "PASSED-00", "PASSED-01", "PASSED-02", "PASSED-03", "PASSED-04", "PASSED-05",
  ]);
  expect(result.onHold.map((held) => held.reference)).toEqual(["HELD"]);
});

test.each([
  [order("A", "2027-01-11"), "Can still be saved: customer needs it today."],
  [fingerprint("A"), "Can still be saved: due by 2027-01-13."],
  [order("A", "2027-01-08"), "Deadline passed: customer needed it by 2027-01-08."],
  [{ ...fingerprint("A"), receivedOn: "2027-01-05" }, "Deadline passed: was due by 2027-01-08."],
  [order("A", "2027-01-20"), "Next in line: customer needs it by 2027-01-20."],
  [order("A"), "Next in line: due by 2027-01-25."],
])("gives a one-line reason (%#)", (input, reason) => {
  expect(dailyTop([input], TODAY).picks[0].reason).toBe(reason);
});

test("the sample orders", () => {
  const { picks, onHold } = dailyTop(rawOrders as ImportedOrder[], TODAY);
  expect(picks.map((pick) => pick.reference)).toEqual([
    "PT-1002", "PT-1007", "PT-1008", "PT-1003", // can still be saved
    "PT-1001", "PT-1010", "PT-1012", // already passed
    "PT-1011", "PT-1006", // everything else
  ]);
  expect(onHold.map((held) => held.reference)).toEqual(["PT-1009", "PT-1004"]);
});
