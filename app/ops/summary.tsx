import type { Lateness } from "@/lib/deadlines";
import type { OrderStage } from "@/lib/stages";

/** Counts across all orders. An order on hold can also be late or at risk. */
export function Summary({ orders }: { orders: { stage: OrderStage; lateness: Lateness }[] }) {
  const totals = [
    {
      name: "Open",
      count: orders.filter((order) => order.stage !== "DELIVERED").length,
      colour:
        "border-teal-200 border-l-teal-600 bg-teal-50 dark:border-teal-800 dark:border-l-teal-500 dark:bg-teal-900/40",
    },
    {
      name: "Late",
      count: orders.filter((order) => order.lateness === "LATE").length,
      colour:
        "border-red-200 border-l-red-700 bg-red-50 dark:border-red-900 dark:border-l-red-500 dark:bg-red-900/30",
    },
    {
      name: "At risk",
      count: orders.filter((order) => order.lateness === "AT_RISK").length,
      colour:
        "border-amber-200 border-l-amber-500 bg-amber-50 dark:border-amber-900 dark:border-l-amber-400 dark:bg-amber-900/30",
    },
    {
      name: "On hold",
      count: orders.filter((order) => order.stage === "ON_HOLD").length,
      colour:
        "border-stone-300 border-l-stone-500 bg-stone-100 dark:border-stone-600 dark:border-l-stone-400 dark:bg-stone-700/50",
    },
  ];

  return (
    <dl className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {totals.map(({ name, count, colour }) => (
        <div key={name} className={`rounded-xl border border-l-4 px-4 py-3 shadow-sm sm:px-5 sm:py-4 ${colour}`}>
          <dt className="text-sm font-medium">{name}</dt>
          <dd className="text-3xl font-semibold">{count}</dd>
        </div>
      ))}
    </dl>
  );
}
