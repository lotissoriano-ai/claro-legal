"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { languageOf } from "@/lib/locale";

type CaseDocument = { document_id: string; title: string; version: number; needs_review: boolean };
type Job = { status: string; total_documents: number; errors: string[] };
type Listing = { documents: CaseDocument[]; latest_job: Job | null };

const ACTIVE = new Set(["queued", "validating", "fetching_data", "selecting_templates", "processing"]);
const POLL_MS = 3000;

const COPY = {
  en: {
    intro: "When every required question is answered, generate the court forms for this case.",
    generate: "Generate PDFs",
    confirmTitle: "You cannot change your answers after this",
    confirmBody: "Once the PDFs are generated, every answer on this case is locked. Check your answers before you continue.",
    confirmYes: "Generate PDFs and lock answers",
    confirmNo: "Not yet",
    reload: "Try again",
    retry: "Try again",
    working: "Preparing your documents. You can leave this page; they will be here when you return.",
    download: "Download",
    downloadAll: "Download all (ZIP)",
    version: "Version",
    check: "Some answers did not fit on this form. Check it before filing.",
    incomplete: "Some required questions still need an answer. Finish the questionnaire, then try again.",
    failed: "The documents could not be prepared. Nothing was lost; you can try again.",
    partial: "Some documents could not be prepared, so none are released yet. You can try again.",
    unavailable: "Documents are not available right now. Try again in a few minutes.",
    forbidden: "Documents cannot be generated for this case at the moment.",
    session: "Your session ended. Sign in again.",
  },
  es: {
    intro: "Cuando todas las preguntas obligatorias estén respondidas, genere los formularios judiciales de este caso.",
    generate: "Generar PDF",
    confirmTitle: "No podrá cambiar sus respuestas después de esto",
    confirmBody: "Una vez generados los PDF, todas las respuestas de este caso quedan bloqueadas. Revise sus respuestas antes de continuar.",
    confirmYes: "Generar PDF y bloquear respuestas",
    confirmNo: "Todavía no",
    reload: "Intentar de nuevo",
    retry: "Intentar de nuevo",
    working: "Estamos preparando sus documentos. Puede salir de esta página; estarán aquí cuando regrese.",
    download: "Descargar",
    downloadAll: "Descargar todo (ZIP)",
    version: "Versión",
    check: "Algunas respuestas no cupieron en este formulario. Revíselo antes de presentarlo.",
    incomplete: "Faltan respuestas obligatorias. Termine el cuestionario e intente de nuevo.",
    failed: "No se pudieron preparar los documentos. No se perdió nada; puede intentar de nuevo.",
    partial: "Algunos documentos no se pudieron preparar, por lo que aún no se entrega ninguno. Puede intentar de nuevo.",
    unavailable: "Los documentos no están disponibles en este momento. Intente en unos minutos.",
    forbidden: "No se pueden generar documentos para este caso en este momento.",
    session: "Su sesión terminó. Inicie sesión de nuevo.",
  },
};

export function CaseDocuments({
  matterId,
  locale,
  status,
  showIntro = true,
  onLockChange,
}: {
  matterId: string;
  locale: string;
  status?: string;
  showIntro?: boolean;
  /** Told when the answers become locked or open again, as generation starts, finishes or fails. */
  onLockChange?: (locked: boolean) => void;
}) {
  const c = COPY[languageOf(locale)];
  const router = useRouter();
  const endpoint = `/api/matters/${matterId}/documents`;
  const [listing, setListing] = useState<Listing | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const wasActive = useRef(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (response.ok) setListing((await response.json()) as Listing);
      else setProblem(response.status === 401 ? c.session : c.unavailable);
    } catch {
      setProblem(c.unavailable);
    }
  }, [endpoint, c]);

  useEffect(() => {
    void load();
  }, [load]);

  const job = listing?.latest_job ?? null;
  const active = job !== null && ACTIVE.has(job.status);
  const released = job?.status === "completed";

  useEffect(() => {
    if (listing) onLockChange?.(active || released);
  }, [listing, active, released, onLockChange]);

  useEffect(() => {
    if (!active) {
      if (wasActive.current) router.refresh(); // the case status changed with the job
      wasActive.current = false;
      return;
    }
    wasActive.current = true;
    const timer = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(timer);
  }, [active, load, router]);

  async function reload() {
    setProblem(null);
    setStarting(true);
    await load();
    setStarting(false);
  }

  async function generate() {
    setConfirming(false);
    setStarting(true);
    setProblem(null);
    try {
      const response = await fetch(`${endpoint}/generate`, {
        method: "POST",
        headers: { "x-claro-csrf": "1", "Idempotency-Key": crypto.randomUUID() },
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: { code?: string } } | null;
        const code = body?.error?.code;
        if (code === "QUESTIONNAIRE_INCOMPLETE") setProblem(c.incomplete);
        else if (response.status === 401) setProblem(c.session);
        else if (response.status === 403) setProblem(c.forbidden);
        else if (code !== "GENERATION_IN_PROGRESS") setProblem(c.unavailable);
      }
      await load();
    } catch {
      setProblem(c.unavailable);
    } finally {
      setStarting(false);
    }
  }

  const outcome =
    job?.status === "failed"
      ? job.errors.includes("QUESTIONNAIRE_INCOMPLETE") ? c.incomplete : c.failed
      : job?.status === "partially_completed" ? c.partial : null;
  const message = problem ?? (active || starting ? null : outcome);

  return (
    <div className="case-documents">
      {active ? (
        <p className="timeline-meta" role="status">{c.working}</p>
      ) : released ? (
        <>
        {listing && listing.documents.length > 1 ? (
          <div className="portal-actions case-documents__all">
            <a className="btn btn--primary" href={`${endpoint}/download`}>
              {c.downloadAll}
            </a>
          </div>
        ) : null}
        <ul className="case-documents__list">
          {listing?.documents.map((item) => (
            <li key={item.document_id}>
              <div>
                <strong>{item.title}</strong>
                <p className="timeline-meta">{c.version} {item.version}</p>
                {item.needs_review ? <p className="case-documents__check">{c.check}</p> : null}
              </div>
              <a className="btn" href={`${endpoint}/${item.document_id}/download`} aria-label={`${c.download} ${item.title}`}>
                {c.download}
              </a>
            </li>
          ))}
        </ul>
        </>
      ) : showIntro && !confirming ? (
        <p className="timeline-meta">{c.intro}</p>
      ) : null}
      {message ? <p className="qn-error" role="alert">{message}</p> : null}
      {!active && !released && status !== "complete" ? (
        confirming ? (
          <div className="callout" role="alertdialog" aria-labelledby="generate-title" aria-describedby="generate-body">
            <strong id="generate-title">{c.confirmTitle}</strong>
            <p id="generate-body">{c.confirmBody}</p>
            <div className="portal-actions">
              <button type="button" className="btn btn--primary" onClick={() => void generate()}>
                {c.confirmYes}
              </button>
              <button type="button" className="btn btn--tab" autoFocus onClick={() => setConfirming(false)}>
                {c.confirmNo}
              </button>
            </div>
          </div>
        ) : (
          <div className="portal-actions">
            <button
              type="button"
              className="btn btn--primary"
              disabled={starting || (!listing && !problem)}
              onClick={() => (listing ? setConfirming(true) : void reload())}
            >
              {!listing && problem ? c.reload : outcome ? c.retry : c.generate}
            </button>
          </div>
        )
      ) : null}
    </div>
  );
}
