import { propelAuthForgotPassword } from "@/lib/propelauthForgotPassword";
import { type NextRequest, NextResponse } from "next/server";

const GENERIC =
  "If this email is registered with Claro Legal, PropelAuth will send a reset link. Open the email and use the reset button — you will set a new password on the secure sign-in site, then return here to sign in.";

export async function POST(req: NextRequest) {
  let email = "";
  try {
    const body = (await req.json()) as { email?: string };
    email = body.email?.trim() ?? "";
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ user_facing_errors: { email: "Enter a valid email address." } }, { status: 400 });
  }

  try {
    const result = await propelAuthForgotPassword(email);
    if (!result.ok && result.status >= 500) {
      return NextResponse.json(
        { user_facing_error: "We could not send reset instructions. Try again in a moment." },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { message: GENERIC, email_sent: result.ok },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { user_facing_error: "We could not reach the sign-in provider. Check your connection and try again." },
      { status: 503 },
    );
  }
}