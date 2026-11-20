import { cookies } from "next/headers";
import { requireEnv } from "@/lib/requiredEnv";
import { NextResponse } from "next/server";

const ACCESS = "__pa_at";

/** PropelAuth client expects the hosted oauth/userinfo JSON shape. */
export async function GET() {
  const jar = await cookies();
  const access = jar.get(ACCESS)?.value;
  if (!access) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const authOrigin = requireEnv("NEXT_PUBLIC_AUTH_URL").replace(/\/$/, "");
  const upstream = await fetch(`${authOrigin}/propelauth/oauth/userinfo`, {
    headers: { Authorization: `Bearer ${access}`, Accept: "application/json" },
    cache: "no-store",
  });

  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
    },
  });
}