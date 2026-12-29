import { describe, expect, test } from "vitest";
import rawOrders from "../data/orders.json";
import { cleanOrder } from "./import-order";
import type { ImportedOrder } from "./import-order";
import { addLabels, filterOrders, readFilters } from "./order-view";
import { TODAY } from "./today";

const orders = addLabels((rawOrders as ImportedOrder[]).map(cleanOrder), TODAY);

function references(query: Record<string, string>) {
  return filterOrders(orders, readFilters(query)).map((order) => order.reference);
}

test.each([
  ["PT-1001", ["Late"]],
  ["PT-1002", ["At risk"]],
  ["PT-1004", ["On hold"]],
  ["PT-1005", []],
  ["PT-1007", ["At risk", "Possible duplicate", "Will miss needed-by"]],
  ["PT-1009", ["Late", "On hold"]],
  ["PT-1011", ["Will miss needed-by"]],
])("%s has labels %j", (reference, labels) => {
  expect(orders.find((order) => order.reference === reference)?.labels).toEqual(labels);
});

describe("filters", () => {
  test("by stage", () => {
    expect(references({ stage: "ON_HOLD" })).toEqual(["PT-1004", "PT-1009"]);
  });

  test("by late or at risk", () => {
    expect(references({ lateness: "LATE" })).toEqual(["PT-1001", "PT-1009", "PT-1010", "PT-1012"]);
    expect(references({ lateness: "AT_RISK" })).toEqual(["PT-1002", "PT-1003", "PT-1007", "PT-1008"]);
  });

  test("both together", () => {
    expect(references({ stage: "ON_HOLD", lateness: "LATE" })).toEqual(["PT-1009"]);
  });

  test("empty or unknown values show everything", () => {
    expect(references({ stage: "", lateness: "" })).toHaveLength(12);
    expect(references({ stage: "OOPS", lateness: "OOPS" })).toHaveLength(12);
  });
});
