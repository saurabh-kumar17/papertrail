import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { db } from "@/db";
import { dailyTop } from "@/lib/daily-top";
import { addLabels } from "@/lib/order-view";
import { holdReasonText } from "@/lib/stages";
import { TODAY } from "@/lib/today";
import { Labels } from "../labels";

export const metadata: Metadata = { title: "Today's top 10 - PaperTrail" };

export default function TodayPage() {
  return (
    <>
      <Link href="/ops" className="underline">
        Back to orders
      </Link>
      <h1 className="my-4 text-2xl font-semibold">Today&apos;s top 10</h1>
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
      <p className="mb-4">
        Showing {picks.length} of {workableCount} open orders that are not on hold.
      </p>
      <Table headings={["#", "Reference", "Customer", "Stage", "Why now", "Labels"]}>
        {picks.map((order, index) => (
          <tr key={order.id} className="border-b align-top">
            <td className="p-2">{index + 1}</td>
            <td className="p-2">
              <OrderLink reference={order.reference} />
            </td>
            <td className="p-2">{order.customerName}</td>
            <td className="p-2">{order.stage}</td>
            <td className="p-2">{order.reason}</td>
            <td className="p-2">
              <Labels labels={order.labels} />
            </td>
          </tr>
        ))}
      </Table>

      <h2 className="mt-8 mb-2 text-xl font-semibold">On hold ({onHold.length})</h2>
      <Table headings={["Reference", "Customer", "Hold reason", "Deadline"]}>
        {onHold.map((order) => (
          <tr key={order.id} className="border-b align-top">
            <td className="p-2">
              <OrderLink reference={order.reference} />
            </td>
            <td className="p-2">{order.customerName}</td>
            <td className="p-2">{holdReasonText(order)}</td>
            <td className="p-2">{order.deadline}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}

function OrderLink({ reference }: { reference: string }) {
  return (
    <Link href={`/ops/${reference}`} className="whitespace-nowrap underline">
      {reference}
    </Link>
  );
}

function Table({ headings, children }: { headings: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            {headings.map((heading) => (
              <th key={heading} scope="col" className="p-2">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
