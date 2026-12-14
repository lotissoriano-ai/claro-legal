import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import type { NextRequest } from "next/server";
import { adminExportFilenames } from "@/lib/adminExportFilenames";
import { requireEnv } from "@/lib/requiredEnv";

function usersExportFallback(request: NextRequest): string {
  const portal = request.nextUrl.searchParams.get("portal")?.trim().toLowerCase();
  if (portal === "firm") return adminExportFilenames.lawFirmUsers;
  if (portal === "staff") return adminExportFilenames.staffConsoleUsers;
  return adminExportFilenames.users;
}

export const dynamic = "force-dynamic";

const accessApiUrl = requireEnv("ACCESS_API_URL");

export async function GET(request: NextRequest) {
  const token = await getAccessTokenAsync();
  if (!token) {
    return new Response(JSON.stringify({ error: { code: "NOT_AUTHENTICATED", message: "Sign in again." } }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  const query = request.nextUrl.searchParams.toString();
  const upstream = await fetch(`${accessApiUrl}/api/v1/admin/users/export${query ? `?${query}` : ""}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "text/csv" },
    cache: "no-store",
  });
  const body = await upstream.arrayBuffer();
  return new Response(body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "text/csv; charset=utf-8",
      "Content-Disposition":
        upstream.headers.get("content-disposition") ??
        `attachment; filename="${usersExportFallback(request)}"`,
      "Cache-Control": "no-store",
    },
  });
}