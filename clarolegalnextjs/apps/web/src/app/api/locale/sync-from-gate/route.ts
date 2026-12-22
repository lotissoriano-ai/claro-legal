import { cookies } from "next/headers";
import { getAccessTokenAsync } from "@propelauth/nextjs/server/app-router";
import { NextResponse } from "next/server";
import { INITIAL_LOCALE_COOKIE } from "@/lib/initialLocale";
import { languageOf } from "@/lib/locale";
import { requireEnv } from "@/lib/requiredEnv";

const accessApiUrl = requireEnv("ACCESS_API_URL");

/** After login, copy claro_initial_locale (or body locale) into app_users.locale when authenticated. */
export async function POST(req: Request) {
  const token = await getAccessTokenAsync();
  if (!token) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { locale?: string };
  const jar = await cookies();
  const raw = (body.locale ?? jar.get(INITIAL_LOCALE_COOKIE)?.value ?? "").trim().toLowerCase();
  if (raw !== "en" && raw !== "es") {
    return NextResponse.json({ ok: true, skipped: true });
  }
  const locale = languageOf(raw);
  if (raw !== locale) {
    return NextResponse.json({ ok: true, skipped: true });
  }
  const res = NextResponse.json({ ok: true, locale });
  res.cookies.set(INITIAL_LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
    sameSite: "lax",
  });
  const upstream = await fetch(`${accessApiUrl}/api/v1/me/locale`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ locale, only_if_unset: true }),
    cache: "no-store",
  });
  if (!upstream.ok) {
    const payload = await upstream.json().catch(() => ({}));
    return NextResponse.json(payload, { status: upstream.status });
  }
  return res;
}