import { propelAuthForgotPassword } from "@/lib/propelauthForgotPassword";
import { forgotPasswordCopy } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";
import { type NextRequest, NextResponse } from "next/server";

function resolveLocale(req: NextRequest, bodyLocale?: string): "en" | "es" {
  const fromBody = bodyLocale?.trim().toLowerCase();
  if (fromBody?.startsWith("es")) return "es";
  if (fromBody?.startsWith("en")) return "en";
  const referer = req.headers.get("referer") ?? "";
  const match = referer.match(/\/(en|es)\/forgot-password/i);
  if (match?.[1]?.toLowerCase() === "es") return "es";
  return "en";
}

export async function POST(req: NextRequest) {
  let email = "";
  let locale: string | undefined;
  try {
    const body = (await req.json()) as { email?: string; locale?: string };
    email = body.email?.trim() ?? "";
    locale = body.locale;
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const lang = resolveLocale(req, locale);
  const copy = forgotPasswordCopy(languageOf(lang));

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json(
      { user_facing_errors: { email: copy.errors.generic } },
      { status: 400 },
    );
  }

  try {
    const result = await propelAuthForgotPassword(email, lang);
    if (!result.ok && result.status >= 500) {
      return NextResponse.json({ user_facing_error: copy.errors.generic }, { status: 503 });
    }
    return NextResponse.json(
      { message: copy.successDefault, email_sent: result.ok, locale: lang },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ user_facing_error: copy.errors.network }, { status: 503 });
  }
}