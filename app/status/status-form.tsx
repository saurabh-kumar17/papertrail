"use client";

import { useState } from "react";
import type { CustomerStatus } from "@/lib/customer-status";
import { cardTitle, errorText, input, primaryButton } from "../styles";
import { ProgressTracker } from "./progress-tracker";

const inputStyle = `mt-1 block w-full ${input}`;

export function StatusForm({ stepDescriptions }: { stepDescriptions: string[] }) {
  const [status, setStatus] = useState<CustomerStatus | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // Stay on this page instead of reloading it.
    const form = new FormData(event.currentTarget);

    // Clear the last answer first, so it is never shown for a new search.
    setStatus(null);
    setError("");
    setIsLoading(true);
    try {
      const response = await fetch("/api/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: form.get("reference"),
          email: form.get("email"),
        }),
      });
      const reply = await response.json();
      if (response.ok) setStatus(reply);
      else setError(reply.error);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          Order reference
          <input name="reference" required placeholder="PT-0000" className={inputStyle} />
        </label>
        <label className="block">
          Email
          <input name="email" type="email" required className={inputStyle} />
        </label>
        <button disabled={isLoading} className={`w-full ${primaryButton}`}>
          {isLoading ? "Checking..." : "Check status"}
        </button>
      </form>

      {error && (
        <p role="alert" className={`mt-6 ${errorText}`}>
          {error}
        </p>
      )}

      {status && (
        <section aria-live="polite" className="mt-6 rounded-xl border border-line bg-shade p-5">
          <h2 className={cardTitle}>{status.service}</h2>
          <p className="my-2">{status.description}</p>
          <p className="text-sm text-muted">Last updated: {status.lastChanged}</p>
          <ProgressTracker currentStep={stepDescriptions.indexOf(status.description)} />
        </section>
      )}
    </>
  );
}
