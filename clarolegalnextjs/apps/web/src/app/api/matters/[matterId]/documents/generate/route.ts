import type { NextRequest } from "next/server";
import { generateDocuments } from "@/lib/documentsBff";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, { params }: { params: Promise<{ matterId: string }> }) {
  return generateDocuments(request, (await params).matterId);
}
