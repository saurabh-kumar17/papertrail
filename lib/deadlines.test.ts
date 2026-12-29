import { describe, expect, test } from "vitest";
import { dueDate, latenessStatus, willMissNeededBy } from "./deadlines";
import { TODAY } from "./today"; // Monday 2027-01-11

describe("dueDate", () => {
  test("uses each service's target", () => {
    expect(dueDate("POLICE_CERT", "2027-01-04")).toBe("2027-01-18");
    expect(dueDate("APOSTILLE", "2027-01-04")).toBe("2027-01-13");
    expect(dueDate("FINGERPRINT", "2027-01-04")).toBe("2027-01-07");
  });

  test("Saturday receipt", () => {
    expect(dueDate("POLICE_CERT", "2027-01-02")).toBe("2027-01-15");
  });

  test("across the year boundary", () => {
    expect(dueDate("APOSTILLE", "2026-12-31")).toBe("2027-01-11");
  });
});

describe("latenessStatus", () => {
  // FINGERPRINT is due 3 working days after receipt.
  const order = { service: "FINGERPRINT", stage: "RECEIVED" } as const;

  test.each([
    ["2027-01-05", "LATE", "due Fri 8 Jan, the working day before today"],
    ["2027-01-06", "AT_RISK", "due Mon 11 Jan, today"],
    ["2027-01-08", "AT_RISK", "due Wed 13 Jan, 2 working days away"],
    ["2027-01-11", "ON_TRACK", "due Thu 14 Jan, 3 working days away"],
  ])("received %s is %s (%s)", (receivedOn, expected) => {
    expect(latenessStatus({ ...order, receivedOn }, TODAY)).toBe(expected);
  });

  test("the at-risk window skips the weekend", () => {
    // Today Fri 8 Jan: the next 2 working days are Mon 11 and Tue 12 Jan.
    const friday = "2027-01-08";
    expect(latenessStatus({ ...order, receivedOn: "2027-01-07" }, friday)).toBe("AT_RISK");
    expect(latenessStatus({ ...order, receivedOn: "2027-01-08" }, friday)).toBe("ON_TRACK");
  });

  test("a delivered order is never late", () => {
    expect(
      latenessStatus({ ...order, receivedOn: "2026-12-01", stage: "DELIVERED" }, TODAY),
    ).toBe("DELIVERED");
  });

  test("an order on hold can still be late", () => {
    expect(
      latenessStatus({ ...order, receivedOn: "2027-01-05", stage: "ON_HOLD" }, TODAY),
    ).toBe("LATE");
  });
});

describe("willMissNeededBy", () => {
  // Due 2027-01-13.
  const order = {
    service: "FINGERPRINT",
    receivedOn: "2027-01-08",
    stage: "RECEIVED",
  } as const;

  test("warns when due after the needed-by date", () => {
    expect(willMissNeededBy({ ...order, neededBy: "2027-01-12" }, TODAY)).toBe(true);
  });

  test("no warning when due on the needed-by date", () => {
    expect(willMissNeededBy({ ...order, neededBy: "2027-01-13" }, TODAY)).toBe(false);
  });

  test("warns when the needed-by date has already passed", () => {
    const late = { ...order, receivedOn: "2027-01-04" }; // due 7 Jan
    expect(willMissNeededBy({ ...late, neededBy: "2027-01-08" }, TODAY)).toBe(true);
  });

  test("no warning without a needed-by date, or once delivered", () => {
    expect(willMissNeededBy({ ...order, neededBy: null }, TODAY)).toBe(false);
    expect(
      willMissNeededBy({ ...order, stage: "DELIVERED", neededBy: "2027-01-12" }, TODAY),
    ).toBe(false);
  });

  test("does not change the lateness status", () => {
    const pt1011 = {
      service: "POLICE_CERT",
      receivedOn: "2027-01-08",
      stage: "RECEIVED",
      neededBy: "2027-01-14",
    } as const;
    expect(willMissNeededBy(pt1011, TODAY)).toBe(true);
    expect(latenessStatus(pt1011, TODAY)).toBe("ON_TRACK");
  });
});
