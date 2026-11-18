import { type NextRequest } from "next/server";
import { forwardAccess, readAccess } from "@/lib/accessBff";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return readAccess(request, path.map((part) => decodeURIComponent(part)).join("/"));
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forwardAccess(request, path.map((part) => decodeURIComponent(part)).join("/"), "POST");
}

export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forwardAccess(request, path.map((part) => decodeURIComponent(part)).join("/"), "PUT");
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forwardAccess(request, path.map((part) => decodeURIComponent(part)).join("/"), "DELETE");
}
