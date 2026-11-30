import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import { type NextRequest, NextResponse } from "next/server";
import { requireEnv } from "@/lib/requiredEnv";

const accessApiUrl = requireEnv("ACCESS_API_URL");

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ matterId: string }> }) {
  const token = await getAccessTokenAsync();
  if (!token) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }
  const { matterId } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { locale?: string };
  const upstream = await fetch(`${accessApiUrl}/api/v1/matters/${matterId}/locale`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ locale: body.locale }),
    cache: "no-store",
  });
  const payload = await upstream.json().catch(() => ({}));
  return NextResponse.json(payload, { status: upstream.status });
}