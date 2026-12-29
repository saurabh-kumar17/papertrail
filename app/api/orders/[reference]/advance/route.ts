import { changeOrder } from "@/db/change-order";
import { requiredText } from "@/lib/request-text";
import { advance } from "@/lib/stages";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  const { reference } = await params;
  const body = await request.json().catch(() => null); // null if not valid JSON
  const input = requiredText(body, ["staffName", "expectedStage"]);
  if (!input.ok) return Response.json({ error: input.error }, { status: 400 });
  const { staffName, expectedStage } = input.values;

  return changeOrder({
    reference,
    staffName,
    rule: (current) => advance(current, expectedStage),
    describe: (before, after) => `Moved from ${before.stage} to ${after.stage}`,
  });
}
