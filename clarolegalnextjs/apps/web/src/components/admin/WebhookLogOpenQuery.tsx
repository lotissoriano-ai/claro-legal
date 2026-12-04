"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { WebhookDetailButton } from "@/components/admin/WebhookDetailButton";

/** Opens detail modal when `?open=<inbox_id>` is present (e.g. old bookmark URLs). */
export function WebhookLogOpenQuery({ locale }: { locale: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const inboxId = searchParams.get("open")?.trim() ?? "";

  if (!inboxId) {
    return null;
  }

  return (
    <WebhookDetailButton
      inboxId={inboxId}
      locale={locale}
      key={inboxId}
      autoOpen
      onClosed={() => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("open");
        const qs = params.toString();
        router.replace(`/${locale}/admin/webhooks${qs ? `?${qs}` : ""}`);
      }}
    />
  );
}