import { codesMatch, openChallenge, PASSWORD_RESET_COOKIE } from "@/lib/passwordResetChallenge";
import { propelAuthUpdatePassword, propelAuthUserIdByEmail } from "@/lib/propelauthBackend";
import { passwordResetCookieOptions } from "@/lib/passwordResetCookies";
import { isValidResetEmail } from "@/lib/sendPasswordResetCode";
import { type NextRequest, NextResponse } from "next/server";

const MIN_PASSWORD = 8;

export async function POST(req: NextRequest) {
  let email = "";
  let code = "";
  let password = "";
  let confirm = "";
  try {
    const body = (await req.json()) as {
      email?: string;
      code?: string;
      password?: string;
      confirm_password?: string;
    };
    email = body.email?.trim() ?? "";
    code = body.code?.trim() ?? "";
    password = body.password ?? "";
    confirm = body.confirm_password ?? "";
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  if (!isValidResetEmail(email)) {
    return NextResponse.json({ user_facing_errors: { email: "Enter a valid email address." } }, { status: 400 });
  }
  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json({ user_facing_errors: { code: "Enter the six-digit code from your email." } }, { status: 400 });
  }
  if (password.length < MIN_PASSWORD) {
    return NextResponse.json(
      { user_facing_errors: { password: `Use at least ${MIN_PASSWORD} characters.` } },
      { status: 400 },
    );
  }
  if (password !== confirm) {
    return NextResponse.json({ user_facing_errors: { confirm_password: "Passwords do not match." } }, { status: 400 });
  }

  const challenge = openChallenge(req.cookies.get(PASSWORD_RESET_COOKIE)?.value);
  const normalized = email.toLowerCase();

  if (!challenge || challenge.email !== normalized || !codesMatch(challenge.codeHash, code)) {
    return NextResponse.json(
      { user_facing_error: "That code is incorrect or expired. Start again from your email." },
      { status: 400 },
    );
  }

  try {
    const userId = await propelAuthUserIdByEmail(normalized);
    if (!userId) {
      return NextResponse.json({ user_facing_error: "That code is incorrect or expired. Start again from your email." }, {
        status: 400,
      });
    }

    await propelAuthUpdatePassword(userId, password);

    const response = NextResponse.json({ status: "ok" }, { status: 200, headers: { "Cache-Control": "no-store" } });
    response.cookies.set(PASSWORD_RESET_COOKIE, "", { ...passwordResetCookieOptions(), maxAge: 0 });
    return response;
  } catch {
    return NextResponse.json(
      { user_facing_error: "We could not update your password. Try again or contact support." },
      { status: 503 },
    );
  }
}