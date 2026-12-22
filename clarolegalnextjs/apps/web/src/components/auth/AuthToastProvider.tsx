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
import { useUser } from "@propelauth/nextjs/client";
import { LocaleGateProfileSync } from "@/components/locale/LocaleGateProfileSync";
import { authToastCopy } from "@/modules/m4-locale";
import { languageOf, type AppLanguage } from "@/lib/locale";

type ToastVariant = "success" | "info" | "error";

type ToastItem = {
  id: string;
  message: string;
  variant: ToastVariant;
  exiting?: boolean;
};

type AuthToastContextValue = {
  showAuthToast: (message: string, variant?: ToastVariant) => void;
};

const AuthToastContext = createContext<AuthToastContextValue | null>(null);

const TOAST_MS = 7000;
const TOAST_EXIT_MS = 280;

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
  return { message: copy.signedOut, variant: "success" };
}

function parseAuthToastParam(value: string | null): AuthToastQueryKind | null {
  if (value === "signed_in" || value === "signed_in_sso" || value === "signed_out") {
    return value;
  }
  return null;
}

function stripQueryKeys(
  pathname: string,
  searchParams: URLSearchParams,
  router: ReturnType<typeof useRouter>,
  keys: string[],
) {
  const params = new URLSearchParams(searchParams.toString());
  let changed = false;
  for (const key of keys) {
    if (params.has(key)) {
      params.delete(key);
      changed = true;
    }
  }
  if (!changed) {
    return;
  }
  const qs = params.toString();
  router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
}

function AuthToastListener() {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const router = useRouter();
  const auth = useUser();
  const { showAuthToast } = useAuthToast();
  const handled = useRef(false);

  useEffect(() => {
    if (auth.loading) {
      return;
    }
    if (handled.current) {
      return;
    }
    const language = localeFromPathname(pathname);
    const fromQuery = parseAuthToastParam(searchParams.get("auth_toast"));
    const signedOut = searchParams.get("signed_out") === "1";
    const onSignIn = /\/sign-in\/?$/.test(pathname);
    const signedInKinds = new Set<AuthToastQueryKind>(["signed_in", "signed_in_sso"]);

    if (fromQuery) {
      handled.current = true;
      if (signedInKinds.has(fromQuery) && onSignIn) {
        stripQueryKeys(pathname, searchParams, router, ["auth_toast"]);
        try {
          sessionStorage.removeItem(AUTH_FLASH_STORAGE_KEY);
        } catch {
          /* ignore */
        }
        return;
      }
      if (fromQuery === "signed_out" && (!onSignIn || auth.user)) {
        stripQueryKeys(pathname, searchParams, router, ["auth_toast"]);
        return;
      }
      const { message, variant } = messageForKind(fromQuery, language);
      showAuthToast(message, variant);
      try {
        sessionStorage.removeItem(AUTH_FLASH_STORAGE_KEY);
      } catch {
        /* ignore */
      }
      stripQueryKeys(pathname, searchParams, router, ["auth_toast"]);
      return;
    }

    const fromStorage = consumeAuthFlash();
    if (fromStorage) {
      handled.current = true;
      if (onSignIn) {
        return;
      }
      const { message, variant } = messageForKind(fromStorage, language);
      showAuthToast(message, variant);
      return;
    }

    if (signedOut && onSignIn) {
      handled.current = true;
      stripQueryKeys(pathname, searchParams, router, ["signed_out"]);
      if (auth.user) {
        return;
      }
      const { message, variant } = messageForKind("signed_out", language);
      showAuthToast(message, variant);
    }
  }, [pathname, searchParams, router, showAuthToast, auth.loading, auth.user]);

  return null;
}

export function AuthToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const baseId = useId();

  const dismiss = useCallback((id: string) => {
    setToasts((current) =>
      current.map((item) => (item.id === id ? { ...item, exiting: true } : item)),
    );
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, TOAST_EXIT_MS);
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
    <div
      className={`auth-toast auth-toast--${toast.variant}${toast.exiting ? " auth-toast--out" : ""}`}
      role="status"
    >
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