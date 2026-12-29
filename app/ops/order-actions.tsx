"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { nextStage } from "@/lib/stages";
import type { OrderStage, Stage } from "@/lib/stages";
import { useStaffName } from "./staff-name";

const buttonStyle = "rounded border px-2 py-1 disabled:opacity-50";

type Props = { reference: string; stage: OrderStage; heldFrom: Stage | null };

export function OrderActions({ reference, stage, heldFrom }: Props) {
  const router = useRouter();
  const staffName = useStaffName();
  const [isSaving, startSaving] = useTransition();
  const [error, setError] = useState("");
  const [showHoldForm, setShowHoldForm] = useState(false);
  const [reason, setReason] = useState("");

  function send(action: "advance" | "hold" | "unhold", fields: object = {}) {
    if (staffName.trim() === "") {
      setError("Enter your name at the top of the page first.");
      return;
    }
    setError("");
    startSaving(async () => {
      const problem = await post(`/api/orders/${reference}/${action}`, {
        staffName,
        ...fields,
      });
      // React needs a second start call for updates made after an "await".
      startSaving(() => {
        if (problem) {
          setError(problem);
          return;
        }
        setShowHoldForm(false);
        setReason("");
        router.refresh(); // Load the new data from the server.
      });
    });
  }

  const next = nextStage(stage);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {next && (
          <button
            className={buttonStyle}
            disabled={isSaving}
            onClick={() => send("advance", { expectedStage: stage })}
          >
            Move to {next}
          </button>
        )}
        {next && !showHoldForm && (
          <button
            className={buttonStyle}
            disabled={isSaving}
            onClick={() => setShowHoldForm(true)}
          >
            Hold
          </button>
        )}
        {stage === "ON_HOLD" && (
          <button className={buttonStyle} disabled={isSaving} onClick={() => send("unhold")}>
            Unhold{heldFrom && ` (back to ${heldFrom})`}
          </button>
        )}
      </div>

      {next && showHoldForm && (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            send("hold", { reason });
          }}
        >
          <input
            required
            aria-label={`Hold reason for ${reference}`}
            placeholder="Hold reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="rounded border px-2 py-1"
          />
          <button className={buttonStyle} disabled={isSaving}>
            Save hold
          </button>
          <button type="button" className={buttonStyle} onClick={() => setShowHoldForm(false)}>
            Cancel
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          {error}{" "}
          <button
            className="underline"
            onClick={() => {
              setError("");
              router.refresh();
            }}
          >
            Refresh orders
          </button>
        </p>
      )}
    </div>
  );
}

/** Returns an error message, or null if the server accepted the change. */
async function post(url: string, body: object): Promise<string | null> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return null;
    const reply = await response.json().catch(() => null);
    return reply?.error ?? `Something went wrong (${response.status}).`;
  } catch {
    return "Could not reach the server. Check whether the change was saved before trying again.";
  }
}
