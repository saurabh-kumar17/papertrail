"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { nextStage } from "@/lib/stages";
import type { OrderStage, Stage } from "@/lib/stages";
import { errorText, input, primaryButton, secondaryButton } from "../styles";
import { useStaffName } from "./staff-name";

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
      <div className="flex flex-wrap gap-2 xl:flex-nowrap xl:whitespace-nowrap">
        {next && (
          <button
            className={primaryButton}
            disabled={isSaving}
            onClick={() => send("advance", { expectedStage: stage })}
          >
            Move to {next}
          </button>
        )}
        {next && !showHoldForm && (
          <button
            className={secondaryButton}
            disabled={isSaving}
            onClick={() => setShowHoldForm(true)}
          >
            Hold
          </button>
        )}
        {stage === "ON_HOLD" && (
          <button className={secondaryButton} disabled={isSaving} onClick={() => send("unhold")}>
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
            className={`${input} w-40`}
          />
          <button className={primaryButton} disabled={isSaving}>
            Save hold
          </button>
          <button type="button" className={secondaryButton} onClick={() => setShowHoldForm(false)}>
            Cancel
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className={`text-sm ${errorText}`}>
          {error}{" "}
          <button
            className="cursor-pointer underline"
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
