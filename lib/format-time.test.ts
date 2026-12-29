import { expect, test } from "vitest";
import { formatIndianTime, formatLongDate } from "./format-time";

test("adds 5 hours 30 minutes, moving to the next day when needed", () => {
  const text = formatIndianTime(new Date("2026-12-31T20:15:00Z"));
  expect(text).toMatch(/^1 Jan 2027, 1:45:00\sam IST$/i);
});

test("shows a date in words without shifting the day", () => {
  expect(formatLongDate("2027-01-11")).toBe("11 January 2027");
});
