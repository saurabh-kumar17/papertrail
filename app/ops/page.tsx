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
import { card, input, link, pageTitle, secondaryButton } from "../styles";
import { Labels } from "./labels";
import { OrderActions } from "./order-actions";
import { Summary } from "./summary";
import { Cell, Row, Table } from "./table";

export const metadata: Metadata = { title: "Orders - PaperTrail" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <h1 className={`mb-4 ${pageTitle}`}>Orders</h1>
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
      <Summary orders={all} />
      <FilterForm filters={filters} />
      <p className="my-4 text-sm text-muted">
        Showing {orders.length} of {all.length} orders
      </p>
      <div className={`overflow-hidden ${card}`}>
        <Table
          headings={["Reference", "Customer", "Service", "Stage", "Due", "Needed by", "Labels", "Actions"]}
        >
          {orders.map((order) => {
            const holdReason = holdReasonText(order);
            return (
              <Row key={order.id}>
                <Cell label="Reference">
                  <Link
                    href={`/ops/${order.reference}`}
                    className={`font-medium whitespace-nowrap ${link}`}
                  >
                    {order.reference}
                  </Link>
                </Cell>
                <Cell label="Customer">{order.customerName}</Cell>
                <Cell label="Service">{order.service}</Cell>
                <Cell label="Stage">
                  {order.stage}
                  {holdReason && <div className="text-muted">Reason: {holdReason}</div>}
                </Cell>
                <Cell label="Due">
                  <span className="whitespace-nowrap">{order.due}</span>
                </Cell>
                <Cell label="Needed by">
                  <span className="whitespace-nowrap">{order.neededBy ?? "-"}</span>
                </Cell>
                <Cell label="Labels">
                  <Labels labels={order.labels} />
                </Cell>
                <Cell label="Actions">
                  <OrderActions
                    reference={order.reference}
                    stage={order.stage}
                    heldFrom={order.heldFrom}
                  />
                </Cell>
              </Row>
            );
          })}
        </Table>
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
      className={`flex flex-wrap items-center gap-4 p-4 text-sm ${card}`}
    >
      <FilterSelect label="Stage" name="stage" options={STAGE_FILTERS} value={filters.stage} />
      <FilterSelect
        label="Late or at risk"
        name="lateness"
        options={LATENESS_FILTERS}
        value={filters.lateness}
      />
      <button className={secondaryButton}>Filter</button>
      <Link href="/ops" className={link}>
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
    <label className="flex w-full items-center gap-2 sm:w-auto">
      {props.label}{" "}
      <select
        name={props.name}
        defaultValue={props.value ?? ""}
        className={`${input} min-w-0 flex-1`}
      >
        <option value="">All</option>
        {props.options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
