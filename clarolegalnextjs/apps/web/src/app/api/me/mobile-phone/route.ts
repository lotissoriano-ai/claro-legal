import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import { type NextRequest, NextResponse } from "next/server";
import { requireEnv } from "@/lib/requiredEnv";

const accessApiUrl = requireEnv("ACCESS_API_URL");

export async function PATCH(req: NextRequest) {
  const token = await getAccessTokenAsync();
  if (!token) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { mobile_phone?: string | null };
  const upstream = await fetch(`${accessApiUrl}/api/v1/me/mobile-phone`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ mobile_phone: body.mobile_phone ?? null }),
    cache: "no-store",
  });
  const payload = await upstream.json().catch(() => ({}));
  return NextResponse.json(payload, { status: upstream.status });
}