import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { db } from "@/db";
import {
  addLabels,
  filterOrders,
  LATENESS_FILTERS,
  readFilters,
  STAGE_FILTERS,
} from "@/lib/order-view";
import type { Filters } from "@/lib/order-view";
import { holdReasonText } from "@/lib/stages";
import { TODAY } from "@/lib/today";
import { Labels } from "./labels";
import { OrderActions } from "./order-actions";

export const metadata: Metadata = { title: "Orders - PaperTrail" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-semibold">Orders</h1>
      <Link href="/ops/today" className="mb-4 inline-block underline">
        Today&apos;s top 10
      </Link>
      <Suspense fallback={<p>Loading orders...</p>}>
        <OrderList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function OrderList({ searchParams }: { searchParams: SearchParams }) {
  await connection(); // Read the database on each visit, not at build time.
  const filters = readFilters(await searchParams);
  const all = addLabels(
    await db.order.findMany({ orderBy: { reference: "asc" } }),
    TODAY,
  );
  const orders = filterOrders(all, filters);

  return (
    <>
      <FilterForm filters={filters} />
      <p className="my-4">
        Showing {orders.length} of {all.length} orders
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              {["Reference", "Customer", "Service", "Stage", "Due", "Needed by", "Labels", "Actions"].map(
                (heading) => (
                  <th key={heading} scope="col" className="p-2 whitespace-nowrap">
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const holdReason = holdReasonText(order);
              return (
                <tr key={order.id} className="border-b align-top">
                  <td className="p-2 whitespace-nowrap">
                    <Link href={`/ops/${order.reference}`} className="underline">
                      {order.reference}
                    </Link>
                  </td>
                  <td className="p-2">{order.customerName}</td>
                  <td className="p-2">{order.service}</td>
                  <td className="p-2">
                    {order.stage}
                    {holdReason && <div>Reason: {holdReason}</div>}
                  </td>
                  <td className="p-2 whitespace-nowrap">{order.due}</td>
                  <td className="p-2 whitespace-nowrap">{order.neededBy ?? "-"}</td>
                  <td className="p-2">
                    <Labels labels={order.labels} />
                  </td>
                  <td className="p-2">
                    <OrderActions
                      reference={order.reference}
                      stage={order.stage}
                      heldFrom={order.heldFrom}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function FilterForm({ filters }: { filters: Filters }) {
  return (
    // Submitting puts the choices in the web address: /ops?stage=...&lateness=...
    // The key resets the boxes when the address changes, e.g. after "Clear".
    <Form
      key={`${filters.stage}-${filters.lateness}`}
      action="/ops"
      className="flex flex-wrap items-center gap-4"
    >
      <FilterSelect label="Stage" name="stage" options={STAGE_FILTERS} value={filters.stage} />
      <FilterSelect
        label="Late or at risk"
        name="lateness"
        options={LATENESS_FILTERS}
        value={filters.lateness}
      />
      <button className="rounded border px-2 py-1">Filter</button>
      <Link href="/ops" className="underline">
        Clear
      </Link>
    </Form>
  );
}

function FilterSelect(props: {
  label: string;
  name: string;
  options: string[];
  value?: string;
}) {
  return (
    <label>
      {props.label}{" "}
      <select
        name={props.name}
        defaultValue={props.value ?? ""}
        className="rounded border bg-background px-2 py-1"
      >
        <option value="">All</option>
        {props.options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
