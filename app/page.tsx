import { connection } from "next/server";
import { Suspense } from "react";
import { db } from "@/db";
import { dueDate, latenessStatus, willMissNeededBy } from "@/lib/deadlines";
import { possibleDuplicates } from "@/lib/duplicates";
import { holdReasonText } from "@/lib/stages";
import { TODAY } from "@/lib/today";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <h1 className="text-2xl font-semibold">PaperTrail</h1>
      <p className="mb-6">Today: {TODAY}</p>
      <Suspense fallback={<p>Loading orders...</p>}>
        <OrderTable />
      </Suspense>
    </main>
  );
}

async function OrderTable() {
  await connection(); // Read the database on each visit, not at build time.
  const orders = await db.order.findMany({ orderBy: { reference: "asc" } });
  const duplicates = possibleDuplicates(orders);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            {["Order", "Customer", "Service", "Stage", "Due", "Status", "Warnings"].map(
              (heading) => (
                <th key={heading} scope="col" className="p-2">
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
                <td className="p-2">{order.reference}</td>
                <td className="p-2">
                  {order.customerName}
                  <div>{order.email}</div>
                </td>
                <td className="p-2">{order.service}</td>
                <td className="p-2">
                  {order.stage}
                  {holdReason && <div>Reason: {holdReason}</div>}
                </td>
                <td className="p-2 whitespace-nowrap">
                  {dueDate(order.service, order.receivedOn)}
                </td>
                <td className="p-2">{latenessStatus(order, TODAY)}</td>
                <td className="p-2">
                  {duplicates.has(order.reference) && <div>Possible duplicate</div>}
                  {willMissNeededBy(order, TODAY) && (
                    <div>Will miss needed-by date ({order.neededBy})</div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
