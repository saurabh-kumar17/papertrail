export const STAGES = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
] as const;

export type Stage = (typeof STAGES)[number];
export type OrderStage = Stage | "ON_HOLD";

export type StageState = {
  stage: OrderStage;
  heldFrom: Stage | null;
  holdReason: string | null;
};

// Each move returns either the new state or a message saying why it is illegal.
export type MoveResult =
  | { ok: true; state: StageState }
  | { ok: false; error: string };

function refuse(error: string): MoveResult {
  return { ok: false, error };
}

/** The next stage, or null if there is none (delivered or on hold). */
export function nextStage(stage: OrderStage): Stage | null {
  if (stage === "ON_HOLD") return null;
  return STAGES[STAGES.indexOf(stage) + 1] ?? null;
}

export function moveTo(current: StageState, target: Stage): MoveResult {
  if (current.stage === "ON_HOLD") {
    return refuse("Order is on hold. Unhold it first.");
  }
  if (nextStage(current.stage) !== target) {
    return refuse(`Cannot move from ${current.stage} to ${target}.`);
  }
  return { ok: true, state: { stage: target, heldFrom: null, holdReason: null } };
}

/**
 * Moves one step forward, but only if the order is still at the stage the
 * sender last saw. This stops a double click from moving it two steps.
 */
export function advance(current: StageState, expectedStage: string): MoveResult {
  if (current.stage !== expectedStage) {
    return refuse(
      `Order is at ${current.stage}, not ${expectedStage}. Refresh and try again.`,
    );
  }
  const next = nextStage(current.stage);
  if (next === null) {
    return refuse(`An order at ${current.stage} cannot move forward.`);
  }
  return moveTo(current, next);
}

export function hold(current: StageState, reason: string): MoveResult {
  if (current.stage === "DELIVERED") {
    return refuse("A delivered order cannot be put on hold.");
  }
  if (current.stage === "ON_HOLD") return refuse("Order is already on hold.");

  const holdReason = reason.trim();
  if (holdReason === "") return refuse("A hold reason is required.");

  return {
    ok: true,
    state: { stage: "ON_HOLD", heldFrom: current.stage, holdReason },
  };
}

export function unhold(current: StageState): MoveResult {
  if (current.stage !== "ON_HOLD") return refuse("Order is not on hold.");
  if (current.heldFrom === null || current.heldFrom === "DELIVERED") {
    return refuse("Order has no valid stage to return to.");
  }
  return {
    ok: true,
    state: { stage: current.heldFrom, heldFrom: null, holdReason: null },
  };
}

/** Text to show for a hold, or null if the order is not on hold. */
export function holdReasonText(current: StageState): string | null {
  if (current.stage !== "ON_HOLD") return null;
  return current.holdReason ?? "Not recorded";
}
