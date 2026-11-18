"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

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
          setError("Enter the client name.");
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
        {canAdd
          ? `Client name (${slotsAvailable} slot${slotsAvailable === 1 ? "" : "s"} left)`
          : "Add client"}
      </label>
      {!canAdd ? (
        <p className="audit-hint">
          Purchase a firm package first — each paid line adds client slots. Then enter the individual&apos;s name here
          and start their questionnaire.
        </p>
      ) : null}
      <div className="firm-add-client__row">
        <input
          id="firm-client-name"
          className="field-input"
          type="text"
          maxLength={200}
          placeholder={canAdd ? "Individual client full name" : "Buy slots to enable"}
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={pending || !canAdd}
        />
        <button className="btn btn--primary" type="submit" disabled={pending || !canAdd}>
          {pending ? "Adding…" : "Add client"}
        </button>
      </div>
      {error ? <p className="field-error">{error}</p> : null}
    </form>
  );
}