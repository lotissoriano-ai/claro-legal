"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { adminRouteLanguage, firmPortalCopy } from "@/modules/m4-locale";

export type CreateFirmClientAction = (
  clientName: string,
) => Promise<{ ok: true; matterId: string } | { ok: false; message: string }>;

type Props = {
  locale: string;
  slotsAvailable: number;
  createClient: CreateFirmClientAction;
};

export function FirmAddClientForm({ locale, slotsAvailable, createClient }: Props) {
  const router = useRouter();
  const lang = adminRouteLanguage(locale);
  const copy = useMemo(() => firmPortalCopy(lang), [lang]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const canAdd = slotsAvailable > 0;

  return (
    <form
      className="firm-add-client"
      onSubmit={(event) => {
        event.preventDefault();
        if (!canAdd) {
          return;
        }
        setError(null);
        const trimmed = name.trim();
        if (!trimmed) {
          setError(copy.addClient.errorNameRequired);
          return;
        }
        startTransition(async () => {
          const result = await createClient(trimmed);
          if (!result.ok) {
            setError(result.message);
            return;
          }
          setName("");
          router.refresh();
          router.push(`/${locale}/firm/matters/${result.matterId}/questionnaire`);
        });
      }}
    >
      <label className="field-label" htmlFor="firm-client-name">
        {canAdd ? copy.addClient.labelSlots(slotsAvailable) : copy.addClient.labelNoSlots}
      </label>
      {!canAdd ? <p className="audit-hint">{copy.addClient.hintNoSlots}</p> : null}
      <div className="firm-add-client__row">
        <input
          id="firm-client-name"
          className="field-input"
          type="text"
          maxLength={200}
          placeholder={canAdd ? copy.addClient.placeholderEnabled : copy.addClient.placeholderDisabled}
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={pending || !canAdd}
        />
        <button className="btn btn--primary" type="submit" disabled={pending || !canAdd}>
          {pending ? copy.addClient.submitting : copy.addClient.submit}
        </button>
      </div>
      {error ? <p className="field-error">{error}</p> : null}
    </form>
  );
}