import type { NextRequest } from "next/server";
import { forwardToCase } from "@/lib/caseBff";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ matterId: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  const { matterId } = await params;
  return forwardToCase(request, matterId, "/questionnaire/state", "GET");
}

export async function POST(request: NextRequest, { params }: Context) {
  const { matterId } = await params;
  return forwardToCase(request, matterId, "/questionnaire", "POST");
}
