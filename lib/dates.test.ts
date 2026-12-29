import { describe, expect, test } from "vitest";
import { addWorkingDays } from "./dates";

describe("addWorkingDays", () => {
  test("day 1 is the next working day", () => {
    expect(addWorkingDays("2027-01-04", 1)).toBe("2027-01-05");
  });

  test("skips the weekend", () => {
    expect(addWorkingDays("2027-01-08", 1)).toBe("2027-01-11"); // Fri -> Mon
  });

  test("Saturday and Sunday starts both count Monday as day 1", () => {
    expect(addWorkingDays("2027-01-02", 1)).toBe("2027-01-04");
    expect(addWorkingDays("2027-01-03", 1)).toBe("2027-01-04");
  });

  test("crosses the year boundary and does not skip 1 January", () => {
    expect(addWorkingDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addWorkingDays("2026-12-31", 2)).toBe("2027-01-04");
  });

  test("0 days returns the same date", () => {
    expect(addWorkingDays("2027-01-04", 0)).toBe("2027-01-04");
  });

  test.each(["2027-02-30", "11-01-2027", ""])("rejects bad date %j", (date) => {
    expect(() => addWorkingDays(date, 1)).toThrow("Invalid date");
  });

  test.each([-1, 1.5])("rejects a day count of %d", (days) => {
    expect(() => addWorkingDays("2027-01-04", days)).toThrow("whole number");
  });
});
