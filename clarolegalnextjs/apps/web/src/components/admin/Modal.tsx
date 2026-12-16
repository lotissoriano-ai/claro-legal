"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { adminCopyForRoute } from "@/modules/m4-locale";

export function ModalFetchLoader({ message }: { message: string }) {
  return (
    <div className="modal-fetch-loader" role="status" aria-live="polite" aria-busy="true">
      <span className="signin-spinner" aria-hidden />
      <span className="timeline-meta">{message}</span>
    </div>
  );
}

export function Modal({
  title,
  onClose,
  wide,
  extraWide,
  children,
  closeLabel,
  titleClassName,
  loading,
}: {
  title: string;
  onClose: () => void;
  wide?: boolean;
  /** Wide modals that load async detail (purchase log, user profile). */
  extraWide?: boolean;
  children: ReactNode;
  closeLabel?: string;
  titleClassName?: string;
  loading?: boolean;
}) {
  const pathname = usePathname();
  const locale = pathname.split("/").filter(Boolean)[0] || "en";
  const label = closeLabel ?? adminCopyForRoute(locale).actions.close;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className={[
          "modal",
          wide || extraWide ? "modal--wide" : "",
          extraWide ? "modal--extra-wide" : "",
          loading ? "modal--loading" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-busy={loading || undefined}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2
            id="modal-title"
            className={[titleClassName, loading ? "modal-title--pending" : ""].filter(Boolean).join(" ") || undefined}
          >
            {title}
          </h2>
          <button
            className="btn btn--quiet modal-close"
            type="button"
            onClick={onClose}
            aria-label={label}
          >
            <span aria-hidden>×</span>
          </button>
        </div>
        <div className={`modal-body${loading ? " modal-body--loading" : ""}`}>{children}</div>
      </div>
    </div>
  );
}
