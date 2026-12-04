import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type SignInCopy = {
  brandTagline: string;
  title: string;
  intro: string;
  email: string;
  password: string;
  submit: string;
  submitting: string;
  forgotPassword: string;
  ssoLink: string;
  localSignInLink: string;
  backHome: string;
  backSignIn: string;
  errors: {
    credentials: string;
    sessionFailed: string;
    sessionBrowser: string;
    unavailable: string;
    twoFactor: string;
    extraStep: (state: string) => string;
    incomplete: string;
    network: string;
    generic: string;
  };
};

export type AuthToastCopy = {
  signedIn: string;
  signedInSso: string;
  signedOut: string;
  dismiss: string;
};

export type ForgotPasswordCopy = {
  brandTagline: string;
  title: string;
  intro: string;
  email: string;
  submit: string;
  submitting: string;
  backSignIn: string;
  backHome: string;
  successDefault: string;
  successHintBefore: string;
  successHintSignIn: string;
  successHintAfter: string;
  errors: { generic: string; network: string };
};

const SIGN_IN_EN: SignInCopy = {
  brandTagline: "Clarity in legal paperwork",
  title: "Sign in",
  intro:
    "Use the email and password for your Claro Legal account. Checkout and invitations use the same email.",
  email: "Email",
  password: "Password",
  submit: "Sign in",
  submitting: "Signing in…",
  forgotPassword: "Forgot password",
    ssoLink: "Already signed in on the shop? Use shop session (optional)",
    localSignInLink: "Sign in with email and password on this page",
    backHome: "Back to home",
  backSignIn: "Back to sign in",
  errors: {
    credentials: "We could not sign you in. Check your email and password.",
    sessionFailed: "Sign-in succeeded but the session could not be started. Try again or contact support.",
    sessionBrowser:
      "Sign-in succeeded but this browser did not keep the session. Use http://localhost:3000 (not https), avoid mixed tabs, then try again.",
    unavailable:
      "Sign-in is temporarily unavailable. Clear cookies for this site and try again, or contact support.",
    twoFactor:
      "This account needs two-factor authentication. Use the PropelAuth sign-in link from your email, or contact support.",
    extraStep: (state) =>
      `Sign-in needs another step (${state}). If this keeps happening, contact support.`,
    incomplete: "Sign-in did not finish. Try again or contact support.",
    network: "We could not reach the sign-in service. Check your connection and try again.",
    generic: "We could not continue. Try again.",
  },
};

const SIGN_IN_ES: SignInCopy = {
  brandTagline: "Claridad en la documentación legal",
  title: "Iniciar sesión",
  intro:
    "Use el correo y la contraseña de su cuenta Claro Legal. La compra y las invitaciones usan el mismo correo.",
  email: "Correo electrónico",
  password: "Contraseña",
  submit: "Iniciar sesión",
  submitting: "Iniciando sesión…",
  forgotPassword: "Olvidé mi contraseña",
    ssoLink: "¿Ya inició sesión en la tienda? Usar esa sesión (opcional)",
    localSignInLink: "Iniciar sesión con correo y contraseña en esta página",
    backHome: "Volver al inicio",
  backSignIn: "Volver al inicio de sesión",
  errors: {
    credentials: "No pudimos iniciar su sesión. Revise su correo y contraseña.",
    sessionFailed:
      "El inicio de sesión fue correcto pero no se pudo crear la sesión. Inténtelo de nuevo o contacte a soporte.",
    sessionBrowser:
      "El inicio de sesión fue correcto pero el navegador no guardó la sesión. Use http://localhost:3000 (no https), evite pestañas mixtas e inténtelo de nuevo.",
    unavailable:
      "El inicio de sesión no está disponible temporalmente. Borre las cookies de este sitio e inténtelo de nuevo, o contacte a soporte.",
    twoFactor:
      "Esta cuenta requiere autenticación en dos pasos. Use el enlace de PropelAuth en su correo o contacte a soporte.",
    extraStep: (state) =>
      `El inicio de sesión requiere otro paso (${state}). Si esto continúa, contacte a soporte.`,
    incomplete: "El inicio de sesión no terminó. Inténtelo de nuevo o contacte a soporte.",
    network: "No pudimos contactar el servicio de inicio de sesión. Revise su conexión e inténtelo de nuevo.",
    generic: "No pudimos continuar. Inténtelo de nuevo.",
  },
};

const AUTH_TOAST_EN: AuthToastCopy = {
  signedIn: "You are signed in.",
  signedInSso: "Signed in with your shop or secure Claro session.",
  signedOut: "You have been signed out.",
  dismiss: "Dismiss",
};

const AUTH_TOAST_ES: AuthToastCopy = {
  signedIn: "Ha iniciado sesión.",
  signedInSso: "Sesión iniciada con su tienda o sesión segura de Claro.",
  signedOut: "Ha cerrado sesión.",
  dismiss: "Cerrar",
};

const FORGOT_EN: ForgotPasswordCopy = {
  brandTagline: SIGN_IN_EN.brandTagline,
  title: "Reset password",
  intro:
    "Enter the email for your Claro Legal account. PropelAuth will email a reset link. Open the link, update your password on the secure sign-in site, then sign in here.",
  email: "Email",
  submit: "Continue",
  submitting: "Sending link…",
  backSignIn: "Back to sign in",
  backHome: "Back to home",
  successDefault: "If this email is registered, check your inbox for a reset link from PropelAuth.",
  successHintBefore: "After you set a new password, use the same email on",
  successHintSignIn: "sign in",
  successHintAfter:
    ". If you are already signed in on the PropelAuth page, you may land on your dashboard automatically.",
  errors: {
    generic: "We could not continue. Try again.",
    network: "We could not reach the server. Check your connection and try again.",
  },
};

const FORGOT_ES: ForgotPasswordCopy = {
  brandTagline: SIGN_IN_ES.brandTagline,
  title: "Restablecer contraseña",
  intro:
    "Ingrese el correo de su cuenta Claro Legal. PropelAuth enviará un enlace. Ábralo, actualice su contraseña en el sitio seguro y vuelva a iniciar sesión aquí.",
  email: "Correo electrónico",
  submit: "Continuar",
  submitting: "Enviando enlace…",
  backSignIn: "Volver al inicio de sesión",
  backHome: "Volver al inicio",
  successDefault:
    "Si este correo está registrado, revise su bandeja de entrada para el enlace de PropelAuth.",
  successHintBefore: "Después de establecer una nueva contraseña, use el mismo correo en",
  successHintSignIn: "iniciar sesión",
  successHintAfter:
    ". Si ya inició sesión en PropelAuth, puede ir a su panel automáticamente.",
  errors: {
    generic: "No pudimos continuar. Inténtelo de nuevo.",
    network: "No pudimos contactar el servidor. Revise su conexión e inténtelo de nuevo.",
  },
};

export function signInCopy(language: AppLanguage): SignInCopy {
  return pickLang(language, SIGN_IN_EN, SIGN_IN_ES);
}

export function authToastCopy(language: AppLanguage): AuthToastCopy {
  return pickLang(language, AUTH_TOAST_EN, AUTH_TOAST_ES);
}

export function forgotPasswordCopy(language: AppLanguage): ForgotPasswordCopy {
  return pickLang(language, FORGOT_EN, FORGOT_ES);
}

export function authCopy(language: AppLanguage) {
  return { signIn: signInCopy(language), forgotPassword: forgotPasswordCopy(language) };
}