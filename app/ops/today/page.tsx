import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { db } from "@/db";
import { dailyTop } from "@/lib/daily-top";
import { addLabels } from "@/lib/order-view";
import { holdReasonText } from "@/lib/stages";
import { TODAY } from "@/lib/today";
import { card, cardTitle, link, pageTitle } from "../../styles";
import { Labels } from "../labels";
import { Cell, Row, Table } from "../table";

export const metadata: Metadata = { title: "Today's top 10 - PaperTrail" };

export default function TodayPage() {
  return (
    <>
      <Link href="/ops" className={`text-sm ${link}`}>
        Back to orders
      </Link>
      <h1 className={`mt-2 mb-4 ${pageTitle}`}>Today&apos;s top 10</h1>
      <Suspense fallback={<p>Loading orders...</p>}>
        <TodayLists />
      </Suspense>
    </>
  );
}

async function TodayLists() {
  await connection(); // Read the database on each visit, not at build time.
  const orders = addLabels(await db.order.findMany(), TODAY);
  const { picks, workableCount, onHold } = dailyTop(orders, TODAY);

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        Showing {picks.length} of {workableCount} open orders that are not on hold.
      </p>
      <ol className="space-y-3">
        {picks.map((order, index) => (
          <li key={order.id} className={`flex gap-4 p-4 sm:p-5 ${card}`}>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground font-semibold text-card">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-lg leading-snug font-semibold">{order.reason}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <OrderLink reference={order.reference} />
                <span>{order.customerName}</span>
                <span className="text-muted">{order.stage}</span>
              </div>
              <Labels labels={order.labels} />
            </div>
          </li>
        ))}
      </ol>

      <section className={`mt-8 overflow-hidden ${card}`}>
        <h2 className={`border-b border-line p-4 lg:border-b-0 ${cardTitle}`}>
          On hold ({onHold.length})
        </h2>
        <Table headings={["Reference", "Customer", "Hold reason", "Deadline"]}>
          {onHold.map((order) => (
            <Row key={order.id}>
              <Cell label="Reference">
                <OrderLink reference={order.reference} />
              </Cell>
              <Cell label="Customer">{order.customerName}</Cell>
              <Cell label="Hold reason">{holdReasonText(order)}</Cell>
              <Cell label="Deadline">{order.deadline}</Cell>
            </Row>
          ))}
        </Table>
      </section>
    </>
  );
}

function OrderLink({ reference }: { reference: string }) {
  return (
    <Link href={`/ops/${reference}`} className={`font-medium whitespace-nowrap ${link}`}>
      {reference}
    </Link>
  );
}
