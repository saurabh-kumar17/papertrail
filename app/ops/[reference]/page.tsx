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
import { card, cardTitle, link, pageTitle } from "../../styles";
import { Labels } from "../labels";
import { OrderActions } from "../order-actions";

export const metadata: Metadata = { title: "Order details - PaperTrail" };

type Params = Promise<{ reference: string }>;

export default function OrderPage({ params }: { params: Params }) {
  return (
    <>
      <Link href="/ops" className={`text-sm ${link}`}>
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
      <div className="mt-2 mb-4 flex flex-wrap items-center gap-3">
        <h1 className={pageTitle}>{order.reference}</h1>
        <Labels labels={order.labels} />
      </div>

      <section className={`p-4 sm:p-6 ${card}`}>
        <dl className="mb-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          {details.map(([name, value]) => (
            <div key={name} className="contents">
              <dt className="text-muted">{name}</dt>
              <dd className="min-w-0 break-words">{value}</dd>
            </div>
          ))}
        </dl>

        <OrderActions
          reference={order.reference}
          stage={order.stage}
          heldFrom={order.heldFrom}
        />
      </section>

      <section className={`mt-6 overflow-x-auto ${card}`}>
        <h2 className={`p-4 ${cardTitle}`}>History (newest first)</h2>
        <table className="w-full text-left text-sm">
          <thead className="bg-shade text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">When</th>
              <th scope="col" className="px-4 py-3 font-medium">What</th>
              <th scope="col" className="px-4 py-3 font-medium">Who</th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry) => (
              <tr key={entry.id} className="border-t border-line align-top transition-colors hover:bg-shade">
                <td className="px-4 py-3">{formatIndianTime(entry.changedAt)}</td>
                <td className="px-4 py-3">{entry.what}</td>
                <td className="px-4 py-3">{entry.changedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
