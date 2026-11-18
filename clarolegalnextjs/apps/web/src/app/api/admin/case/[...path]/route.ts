import { forwardAdmin } from "@/lib/caseBff";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forwardAdmin(request, path.map((part) => decodeURIComponent(part)).join("/"));
}
