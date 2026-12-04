import { type NextRequest, NextResponse } from "next/server";
import { INITIAL_LOCALE_COOKIE } from "@/lib/initialLocale";
import { languageOf } from "@/lib/locale";

const MAX_AGE = 60 * 60 * 24 * 400;

/** Pre-login (and gate) locale choice — read after sign-in to set app_users.locale. */
export async function PATCH(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { locale?: string };
  const raw = (body.locale ?? "").trim().toLowerCase();
  if (raw !== "en" && raw !== "es") {
    return NextResponse.json({ error: "invalid_locale" }, { status: 400 });
  }
  const locale = languageOf(raw);
  const res = NextResponse.json({ locale });
  res.cookies.set(INITIAL_LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: MAX_AGE,
    sameSite: "lax",
    secure: req.nextUrl.protocol === "https:",
  });
  return res;
}