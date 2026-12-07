"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AUTH_FLASH_STORAGE_KEY,
  consumeAuthFlash,
  type AuthFlashKind,
  type AuthToastQueryKind,
} from "@/lib/authFlash";
import { LocaleGateProfileSync } from "@/components/locale/LocaleGateProfileSync";
import { authToastCopy } from "@/modules/m4-locale";
import { languageOf, type AppLanguage } from "@/lib/locale";

type ToastVariant = "success" | "info";

type ToastItem = {
  id: string;
  message: string;
  variant: ToastVariant;
};

type AuthToastContextValue = {
  showAuthToast: (message: string, variant?: ToastVariant) => void;
};

const AuthToastContext = createContext<AuthToastContextValue | null>(null);

const TOAST_MS = 7000;

function localeFromPathname(pathname: string): AppLanguage {
  return languageOf(pathname.match(/^\/(en|es)(\/|$)/)?.[1] ?? "en");
}

function messageForKind(kind: AuthFlashKind | "signed_out", language: AppLanguage): { message: string; variant: ToastVariant } {
  const copy = authToastCopy(language);
  if (kind === "signed_in") {
    return { message: copy.signedIn, variant: "success" };
  }
  if (kind === "signed_in_sso") {
    return { message: copy.signedInSso, variant: "success" };
  }
  return { message: copy.signedOut, variant: "info" };
}

function parseAuthToastParam(value: string | null): AuthToastQueryKind | null {
  if (value === "signed_in" || value === "signed_in_sso" || value === "signed_out") {
    return value;
  }
  return null;
}

function AuthToastListener() {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showAuthToast } = useAuthToast();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) {
      return;
    }
    const language = localeFromPathname(pathname);
    const fromQuery = parseAuthToastParam(searchParams.get("auth_toast"));
    const signedOut = searchParams.get("signed_out") === "1";
    const onSignIn = /\/sign-in\/?$/.test(pathname);

    if (fromQuery) {
      handled.current = true;
      const { message, variant } = messageForKind(fromQuery, language);
      showAuthToast(message, variant);
      try {
        sessionStorage.removeItem(AUTH_FLASH_STORAGE_KEY);
      } catch {
        /* ignore */
      }
      const params = new URLSearchParams(searchParams.toString());
      params.delete("auth_toast");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      return;
    }

    const fromStorage = consumeAuthFlash();
    if (fromStorage) {
      handled.current = true;
      const { message, variant } = messageForKind(fromStorage, language);
      showAuthToast(message, variant);
      return;
    }

    if (signedOut && onSignIn) {
      handled.current = true;
      const { message, variant } = messageForKind("signed_out", language);
      showAuthToast(message, variant);
      const params = new URLSearchParams(searchParams.toString());
      params.delete("signed_out");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  }, [pathname, searchParams, router, showAuthToast]);

  return null;
}

export function AuthToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const baseId = useId();

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const showAuthToast = useCallback(
    (message: string, variant: ToastVariant = "success") => {
      const id = `${baseId}-${Date.now()}`;
      setToasts((current) => [...current, { id, message, variant }]);
      window.setTimeout(() => dismiss(id), TOAST_MS);
    },
    [baseId, dismiss],
  );

  const value = useMemo(() => ({ showAuthToast }), [showAuthToast]);

  return (
    <AuthToastContext.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        <AuthToastListener />
      </Suspense>
      <LocaleGateProfileSync />
      <div className="auth-toast-stack" aria-live="polite" aria-relevant="additions">
        {toasts.map((toast) => (
          <AuthToastCard key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
        ))}
      </div>
    </AuthToastContext.Provider>
  );
}

function AuthToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const pathname = usePathname() ?? "/";
  const dismissLabel = authToastCopy(localeFromPathname(pathname)).dismiss;

  return (
    <div className={`auth-toast auth-toast--${toast.variant}`} role="status">
      <p className="auth-toast__message">{toast.message}</p>
      <button type="button" className="auth-toast__dismiss" onClick={onDismiss} aria-label={dismissLabel}>
        ×
      </button>
    </div>
  );
}

export function useAuthToast(): AuthToastContextValue {
  const ctx = useContext(AuthToastContext);
  if (!ctx) {
    throw new Error("useAuthToast must be used within AuthToastProvider");
  }
  return ctx;
}