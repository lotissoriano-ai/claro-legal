import {
  generateResetCode,
  PASSWORD_RESET_COOKIE,
  sealChallenge,
} from "@/lib/passwordResetChallenge";
import { propelAuthUserIdByEmail } from "@/lib/propelauthBackend";
import { passwordResetCookieOptions } from "@/lib/passwordResetCookies";
import { isValidResetEmail, sendPasswordResetCode } from "@/lib/sendPasswordResetCode";
import { type NextRequest, NextResponse } from "next/server";

const GENERIC =
  "If this email is registered, we sent a six-digit verification code. Check your inbox and enter it on the next step.";

export async function POST(req: NextRequest) {
  let email = "";
  try {
    const body = (await req.json()) as { email?: string };
    email = body.email?.trim() ?? "";
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  if (!isValidResetEmail(email)) {
    return NextResponse.json({ user_facing_errors: { email: "Enter a valid email address." } }, { status: 400 });
  }

  const normalized = email.toLowerCase();

  try {
    const userId = await propelAuthUserIdByEmail(normalized);
    const response = NextResponse.json(
      { message: GENERIC, dev_code: undefined as string | undefined },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );

    if (!userId) {
      return response;
    }

    const code = generateResetCode();
    const sealed = sealChallenge(normalized, code);
    const mail = await sendPasswordResetCode(normalized, code);

    const cookieOpts = passwordResetCookieOptions();
    const payload: { message: string; dev_code?: string; code_on_screen?: boolean } = {
      message: mail.sent
        ? GENERIC
        : "Enter the verification code below. On localhost we show the code on this page when email is not configured.",
    };
    if (mail.devHint) {
      payload.dev_code = mail.devHint;
      payload.code_on_screen = true;
    }

    const out = NextResponse.json(payload, { status: 200, headers: { "Cache-Control": "no-store" } });
    out.cookies.set(PASSWORD_RESET_COOKIE, sealed, cookieOpts);
    return out;
  } catch {
    return NextResponse.json(
      { user_facing_error: "We could not start a password reset. Try again in a moment." },
      { status: 503 },
    );
  }
}