import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import { NextResponse } from "next/server";
import { requireEnv } from "@/lib/requiredEnv";

export const dynamic = "force-dynamic";

const accessApiUrl = requireEnv("ACCESS_API_URL");

export async function GET() {
  const token = await getAccessTokenAsync();
  if (!token) {
    return NextResponse.json({ error: { message: "Sign in again." } }, { status: 401 });
  }
  try {
    const upstream = await fetch(
      `${accessApiUrl}/api/v1/admin/users?limit=100&offset=0&status=active&portal=staff`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
    const payload = await upstream.json().catch(() => ({}));
    return NextResponse.json(payload, {
      status: upstream.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: { message: "Staff accounts could not be loaded." } },
      { status: 503 },
    );
  }
}
