import { expect, test } from "vitest";
import { possibleDuplicates } from "./duplicates";

const order = {
  reference: "A",
  email: "a@example.com",
  service: "FINGERPRINT",
  receivedOn: "2027-01-08",
};

test("flags every order in a matching group", () => {
  const orders = [order, { ...order, reference: "B" }];
  expect(possibleDuplicates(orders)).toEqual(new Set(["A", "B"]));
});

test.each([
  { email: "b@example.com" },
  { service: "APOSTILLE" },
  { receivedOn: "2027-01-07" },
])("does not flag orders that differ by %j", (change) => {
  const orders = [order, { ...order, reference: "B", ...change }];
  expect(possibleDuplicates(orders).size).toBe(0);
});
