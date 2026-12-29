const steps = ["Received", "Documents checked", "Submitted", "Issued", "Delivered"];

/**
 * Shows the five steps, with the current one highlighted. The current step is
 * -1 during a hold: we then show nothing, because the customer is not told
 * which stage the order was at.
 */
export function ProgressTracker({ currentStep }: { currentStep: number }) {
  if (currentStep === -1) return null;

  return (
    <ol aria-label="Progress" className="mt-5 border-t border-line pt-5">
      {steps.map((name, index) => {
        const isCurrent = index === currentStep;
        const isReached = index <= currentStep;
        return (
          <li
            key={name}
            aria-current={isCurrent ? "step" : undefined}
            className="relative flex items-center gap-3 pb-5 last:pb-0"
          >
            {index < steps.length - 1 && (
              <span
                aria-hidden
                className={`absolute top-7 bottom-0 left-3.5 w-0.5 -translate-x-1/2 ${
                  index < currentStep ? "bg-foreground" : "bg-line"
                }`}
              />
            )}
            <span
              aria-hidden
              className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                isReached
                  ? "border-transparent bg-foreground text-card"
                  : "border-control bg-card text-muted"
              }`}
            >
              {isReached ? "✓" : index + 1}
            </span>
            <span className={isCurrent ? "font-semibold" : isReached ? "" : "text-muted"}>
              {name}
              {isCurrent && <span className="ml-2 text-sm font-normal text-muted">Current step</span>}
              {isReached && !isCurrent && <span className="sr-only"> (done)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
