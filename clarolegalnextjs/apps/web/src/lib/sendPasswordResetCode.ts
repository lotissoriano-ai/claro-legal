const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isValidResetEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

function isLocalAppOrigin(): boolean {
  const app = (process.env.APP_PUBLIC_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "").toLowerCase();
  return app.includes("localhost") || app.includes("127.0.0.1");
}

function shouldShowCodeOnScreen(): boolean {
  if (process.env.CLARO_EXPOSE_PASSWORD_RESET_CODE === "1") {
    return true;
  }
  if (process.env.CLARO_EXPOSE_PASSWORD_RESET_CODE === "0") {
    return false;
  }
  if (process.env.RESEND_API_KEY?.trim()) {
    return false;
  }
  return isLocalAppOrigin();
}

export async function sendPasswordResetCode(email: string, code: string): Promise<{ sent: boolean; devHint?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.PASSWORD_RESET_FROM_EMAIL?.trim() ?? "Claro Legal <noreply@claro.local>";

  if (resendKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email.trim().toLowerCase()],
        subject: "Your Claro Legal verification code",
        text: `Your verification code is ${code}. It expires in 15 minutes.\n\nIf you did not request this, you can ignore this email.`,
      }),
      cache: "no-store",
    });
    if (response.ok) {
      return { sent: true };
    }
  }

  if (shouldShowCodeOnScreen()) {
    return { sent: false, devHint: code };
  }

  return { sent: false };
}