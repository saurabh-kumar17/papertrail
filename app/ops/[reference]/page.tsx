import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { db } from "@/db";
import { formatIndianTime } from "@/lib/format-time";
import { addLabels } from "@/lib/order-view";
import { holdReasonText } from "@/lib/stages";
import { TODAY } from "@/lib/today";
import { Labels } from "../labels";
import { OrderActions } from "../order-actions";

export const metadata: Metadata = { title: "Order details - PaperTrail" };

type Params = Promise<{ reference: string }>;

export default function OrderPage({ params }: { params: Params }) {
  return (
    <>
      <Link href="/ops" className="underline">
        Back to orders
      </Link>
      <Suspense fallback={<p>Loading order...</p>}>
        <OrderDetails params={params} />
      </Suspense>
    </>
  );
}

async function OrderDetails({ params }: { params: Params }) {
  await connection(); // Read the database on each visit, not at build time.
  const { reference } = await params;

  // Load every order, because spotting a duplicate means comparing them.
  const orders = addLabels(await db.order.findMany(), TODAY);
  const order = orders.find((item) => item.reference === reference);
  if (!order) notFound();

  const history = await db.historyEntry.findMany({
    where: { orderId: order.id },
    orderBy: { id: "desc" },
  });

  const details = [
    ["Customer", order.customerName],
    ["Email", order.email],
    ["Service", order.service],
    ["Stage", `${order.stage} (since ${order.stageSince})`],
    ["Hold reason", holdReasonText(order)],
    ["Received", order.receivedOn],
    ["Due", order.due],
    ["Needed by", order.neededBy ?? "-"],
  ].filter(([, value]) => value !== null);

  return (
    <>
      <h1 className="my-4 text-2xl font-semibold">{order.reference}</h1>
      <Labels labels={order.labels} />

      <dl className="my-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
        {details.map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="font-semibold">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <OrderActions
        reference={order.reference}
        stage={order.stage}
        heldFrom={order.heldFrom}
      />

      <h2 className="mt-8 mb-2 text-xl font-semibold">History (newest first)</h2>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th scope="col" className="p-2">When</th>
            <th scope="col" className="p-2">What</th>
            <th scope="col" className="p-2">Who</th>
          </tr>
        </thead>
        <tbody>
          {history.map((entry) => (
            <tr key={entry.id} className="border-b">
              <td className="p-2">{formatIndianTime(entry.changedAt)}</td>
              <td className="p-2">{entry.what}</td>
              <td className="p-2">{entry.changedBy}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
