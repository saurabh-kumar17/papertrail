import type { Label } from "@/lib/order-view";

const colours: Record<Label, string> = {
  Late: "bg-red-100 text-red-900",
  "At risk": "bg-amber-100 text-amber-900",
  "On hold": "bg-blue-100 text-blue-900",
  "Possible duplicate": "bg-purple-100 text-purple-900",
  "Will miss needed-by": "bg-orange-100 text-orange-900",
};

export function Labels({ labels }: { labels: Label[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {labels.map((label) => (
        <span
          key={label}
          className={`rounded px-2 py-0.5 text-xs whitespace-nowrap ${colours[label]}`}
        >
          {label}
        </span>
      ))}
    </div>
  );
}
