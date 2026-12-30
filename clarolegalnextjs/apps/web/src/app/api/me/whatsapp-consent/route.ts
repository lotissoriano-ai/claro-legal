import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import { NextResponse } from "next/server";
import { requireEnv } from "@/lib/requiredEnv";

const accessApiUrl = requireEnv("ACCESS_API_URL");

async function upstream(path: string, init?: RequestInit) {
  const token = await getAccessTokenAsync();
  if (!token) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }
  const upstreamRes = await fetch(`${accessApiUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  const payload = await upstreamRes.json().catch(() => ({}));
  return NextResponse.json(payload, { status: upstreamRes.status });
}

export async function GET() {
  return upstream("/api/v1/me/whatsapp-consent");
}