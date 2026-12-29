import type { Label } from "@/lib/order-view";

// Status badges are filled in. Extra warnings are only outlined, so late, at
// risk and on hold stand out first.
const colours: Record<Label, string> = {
  Late: "border-transparent bg-red-700 text-white",
  "At risk": "border-transparent bg-amber-300 text-amber-950",
  "On hold": "border-transparent bg-stone-300 text-stone-900 dark:bg-stone-600 dark:text-white",
  "Possible duplicate": "border-purple-400 text-purple-800 dark:text-purple-200",
  "Will miss needed-by": "border-sky-500 text-sky-800 dark:text-sky-200",
};

export function Labels({ labels }: { labels: Label[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {labels.map((label) => (
        <span
          key={label}
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${colours[label]}`}
        >
          {label}
        </span>
      ))}
    </div>
  );
}
