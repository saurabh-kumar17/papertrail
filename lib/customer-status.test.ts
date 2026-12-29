import { expect, test } from "vitest";
import { customerStatus } from "./customer-status";
import { STAGES } from "./stages";

test("every stage has its own description, without internal codes", () => {
  const stages = [...STAGES, "ON_HOLD"] as const;
  const descriptions = stages.map(
    (stage) =>
      customerStatus({ service: "APOSTILLE", stage, stageSince: "2027-01-11" }).description,
  );
  expect(new Set(descriptions).size).toBe(stages.length);
  for (const text of descriptions) expect(text).not.toMatch(/_|hold|late/i);
});
