import { changeOrder } from "@/db/change-order";
import { requiredText } from "@/lib/request-text";
import { unhold } from "@/lib/stages";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  const { reference } = await params;
  const body = await request.json().catch(() => null); // null if not valid JSON
  const input = requiredText(body, ["staffName"]);
  if (!input.ok) return Response.json({ error: input.error }, { status: 400 });
  const { staffName } = input.values;

  return changeOrder({
    reference,
    staffName,
    rule: unhold,
    describe: (_before, after) => `Taken off hold, back to ${after.stage}`,
  });
}
