"use client";

import { useMemo, useState } from "react";
import { answerLabel, answerTypeName, formatAnswerValue } from "@/components/admin/answerFormat";
import { adminFormsCopy, adminRouteLanguage } from "@/modules/m4-locale";

type MaskedAnswer = {
  question_key: string;
  label?: { en?: string; es?: string };
  instance_id: string | null;
  answer_type: string;
  sensitive: boolean;
  value: unknown;
};

async function postCase(path: string, body: unknown) {
  const response = await fetch(`/api/admin/case/${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-claro-csrf": "1",
      "idempotency-key": crypto.randomUUID(),
    },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  return { ok: response.ok, payload, message: payload?.error?.message as string | undefined };
}

export function AnswerReview({
  matterId,
  locale,
  canView,
  canReveal,
}: {
  matterId: string;
  locale: string;
  canView: boolean;
  canReveal: boolean;
}) {
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
  const [reason, setReason] = useState("");
  const [answers, setAnswers] = useState<MaskedAnswer[] | null>(null);
  const [opened, setOpened] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [typeFilter, setTypeFilter] = useState("");
  const visible = useMemo(() => {
    if (!answers) return [];
    return answers
      .filter((item) => item.answer_type !== "info")
      .filter((item) => !typeFilter || item.answer_type === typeFilter);
  }, [answers, typeFilter]);
  const typeOptions = useMemo(() => {
    if (!answers) return [];
    return [...new Set(answers.map((item) => item.answer_type).filter((type) => type !== "info"))].sort();
  }, [answers]);

  if (!canView) {
    return <p className="timeline-meta">{f.answerReview.noPermission}</p>;
  }

  async function load() {
    setPending(true);
    setMessage(null);
    const result = await postCase(`matters/${matterId}/answers`, { reason });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? f.answerReview.loadFailed);
      return;
    }
    setAnswers(result.payload.answers ?? []);
  }

  async function reveal(answer: MaskedAnswer) {
    setMessage(null);
    const result = await postCase(`matters/${matterId}/answers/${answer.question_key}/reveal`, {
      reason,
      instance_id: answer.instance_id,
    });
    if (!result.ok) {
      setMessage(result.message ?? f.answerReview.revealFailed);
      return;
    }
    const key = `${answer.question_key}:${answer.instance_id ?? ""}`;
    setOpened((current) => ({ ...current, [key]: String(result.payload.value ?? "") }));
  }

  const reasonReady = reason.trim().length >= 5;

  return (
    <div className="answer-review-form">
      <p className="timeline-meta">{f.answerReview.intro}</p>
      <div className="answer-review-toolbar">
        <label className="answer-review-reason">
          {f.answerReview.reasonLabel}
          <input
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            placeholder={f.answerReview.reasonPlaceholder}
            autoComplete="off"
          />
        </label>
        <button type="button" className="btn btn--primary" disabled={pending || !reasonReady} onClick={() => void load()}>
          {pending ? f.answerReview.loading : f.answerReview.load}
        </button>
      </div>
      {!reasonReady ? (
        <p className="timeline-meta" role="status">
          {reason.trim().length === 0 ? f.answerReview.reasonRequired : f.answerReview.reasonMin}
        </p>
      ) : null}
      {message ? (
        <p className="qn-notice" role="alert">
          {message}
        </p>
      ) : null}
      {answers ? (
        visible.length === 0 ? (
          <p className="timeline-meta">{f.answerReview.noAnswers}</p>
        ) : (
          <div className="answer-review">
            {typeOptions.length > 1 ? (
              <label className="answer-review-filter">
                {f.answerReview.filterType}
                <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                  <option value="">{f.answerReview.allTypes}</option>
                  {typeOptions.map((type) => (
                    <option key={type} value={type}>
                      {answerTypeName(type, locale)}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <p className="timeline-meta">{f.answerReview.answerCount(visible.length)}</p>
            <div className="answer-review-list">
              {visible.map((answer) => {
                const key = `${answer.question_key}:${answer.instance_id ?? ""}`;
                const display = answer.sensitive
                  ? (opened[key] ?? f.answerReview.hiddenSensitive)
                  : formatAnswerValue(answer.answer_type, answer.value, locale);
                return (
                  <div key={key} className="matter-row">
                    <div>
                      <div className="matter-row-title">{answerLabel(answer.label, answer.question_key, locale)}</div>
                      <div className="matter-row-sub">
                        {answerTypeName(answer.answer_type, locale)}
                        {answer.instance_id ? ` · ${f.answerReview.repeatItem}` : ""}
                        {" · "}
                        <span className="answer-review-value">{display}</span>
                      </div>
                      <p className="timeline-meta">{answer.question_key}</p>
                    </div>
                    {answer.sensitive && canReveal ? (
                      <button type="button" className="btn btn--quiet" disabled={!reasonReady} onClick={() => void reveal(answer)}>
                        {f.answerReview.reveal}
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )
      ) : null}
    </div>
  );
}