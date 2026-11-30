import type { NextRequest } from "next/server";
import { forwardToCase } from "@/lib/caseBff";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ matterId: string }> }) {
  const { matterId } = await params;
  const body = await request.text();
  return forwardToCase(request, matterId, "/questionnaire/answers", "PATCH", {
    body,
    engageOnAnswerSave: true,
  });
}
