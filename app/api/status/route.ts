import { db } from "@/db";
import { customerStatus } from "@/lib/customer-status";
import { cleanEmail } from "@/lib/import-order";
import { requiredText } from "@/lib/request-text";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null); // null if not valid JSON
  const input = requiredText(body, ["reference", "email"]);
  if (!input.ok) return Response.json({ error: input.error }, { status: 400 });

  // Both must match the same order. Only these three columns are read, so
  // names, history and hold reasons never leave the database.
  const order = await db.order.findUnique({
    where: {
      reference: input.values.reference.toUpperCase(),
      email: cleanEmail(input.values.email),
    },
    select: { service: true, stage: true, stageSince: true },
  });

  // One message for both mistakes, so nobody can find out which orders exist.
  if (!order) {
    return Response.json(
      { error: "We could not find an order with that reference and email." },
      { status: 404 },
    );
  }
  return Response.json(customerStatus(order));
}
