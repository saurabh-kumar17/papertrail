import { describe, expect, test } from "vitest";
import { advance, hold, holdReasonText, moveTo, STAGES, unhold } from "./stages";
import type { Stage, StageState } from "./stages";

function at(stage: Stage): StageState {
  return { stage, heldFrom: null, holdReason: null };
}

const held: StageState = {
  stage: "ON_HOLD",
  heldFrom: "SUBMITTED",
  holdReason: "Missing form",
};

describe("moveTo", () => {
  // Try every from/to pair: only one step forward may succeed.
  for (const [i, from] of STAGES.entries()) {
    for (const [j, to] of STAGES.entries()) {
      const allowed = j === i + 1;
      test(`${from} to ${to} is ${allowed ? "allowed" : "refused"}`, () => {
        const result = moveTo(at(from), to);
        if (allowed) expect(result).toEqual({ ok: true, state: at(to) });
        else expect(result.ok).toBe(false);
      });
    }
  }

  test("refuses to move an order that is on hold", () => {
    expect(moveTo(held, "ISSUED").ok).toBe(false);
  });
});

describe("hold", () => {
  test.each(["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED"] as const)(
    "%s can be held and returns to the same stage",
    (stage) => {
      const result = hold(at(stage), "  Missing form  ");
      expect(result).toEqual({
        ok: true,
        state: { stage: "ON_HOLD", heldFrom: stage, holdReason: "Missing form" },
      });
      if (result.ok) {
        expect(unhold(result.state)).toEqual({ ok: true, state: at(stage) });
      }
    },
  );

  test("refuses a delivered order", () => {
    expect(hold(at("DELIVERED"), "Reason").ok).toBe(false);
  });

  test.each(["", "   "])("refuses an empty reason %j", (reason) => {
    expect(hold(at("RECEIVED"), reason).ok).toBe(false);
  });

  test("refuses an order already on hold", () => {
    expect(hold(held, "Another reason").ok).toBe(false);
  });
});

describe("unhold", () => {
  test("refuses an order that is not on hold", () => {
    expect(unhold(at("RECEIVED")).ok).toBe(false);
  });

  test("refuses when heldFrom is missing", () => {
    expect(unhold({ ...held, heldFrom: null }).ok).toBe(false);
  });
});

describe("a hold imported without a reason", () => {
  const imported: StageState = { ...held, holdReason: null };

  test("shows Not recorded", () => {
    expect(holdReasonText(imported)).toBe("Not recorded");
    expect(holdReasonText(held)).toBe("Missing form");
    expect(holdReasonText(at("RECEIVED"))).toBeNull();
  });

  test("can still be taken off hold", () => {
    expect(unhold(imported)).toEqual({ ok: true, state: at("SUBMITTED") });
  });
});

describe("advance", () => {
  test("moves one step when the expected stage matches", () => {
    expect(advance(at("RECEIVED"), "RECEIVED")).toEqual({
      ok: true,
      state: at("DOCS_CHECKED"),
    });
  });

  test("refuses when the order has already moved on", () => {
    expect(advance(at("DOCS_CHECKED"), "RECEIVED").ok).toBe(false);
  });

  test("refuses delivered and on-hold orders", () => {
    expect(advance(at("DELIVERED"), "DELIVERED").ok).toBe(false);
    expect(advance(held, "ON_HOLD").ok).toBe(false);
  });
});
