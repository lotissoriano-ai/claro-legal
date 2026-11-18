"use client";

import { useEffect, useRef, useState } from "react";
import {
  answerTypeLabel,
  languageOf,
  readableKey,
  requiredSummary,
  textOf,
  visibilitySummary,
  type Language,
} from "@/components/admin/questionnaireText";
import type { DraftQuestion, QuestionnaireDraft, RuleValue } from "@/lib/admin";

type OptionRow = { value: string; en: string; es: string };
type Follow = { question: string; op: "equals" | "not_equals" | "answered" | "not_answered"; value: string };
type FlowItem = { question: DraftQuestion; stepKey: string };
type PreviewQuestion = { key: string; type: string; label?: { en?: string; es?: string } | null };

const emptyOption = (): OptionRow => ({ value: "", en: "", es: "" });

const QUESTION_KEY_PATTERN = /^[a-z][a-z0-9_]{1,62}$/;

function formatFieldErrors(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object" && "field" in item) {
      const field = String((item as { field?: string }).field ?? "field");
      const code = String((item as { code?: string }).code ?? "").replaceAll("_", " ").toLowerCase();
      return code ? `${field}: ${code}` : field;
    }
    return "This value is not valid.";
  });
}

async function postDraft(path: string, body: unknown, idempotencyKey?: string) {
  const headers: Record<string, string> = { "content-type": "application/json", "x-claro-csrf": "1" };
  if (idempotencyKey) headers["idempotency-key"] = idempotencyKey;
  const response = await fetch(path, { method: "POST", headers, body: JSON.stringify(body) });
  const payload = await response.json().catch(() => ({}));
  return { ok: response.ok, payload };
}

function readFollow(rule: RuleValue): Follow | null {
  if (!rule || typeof rule !== "object" || Array.isArray(rule)) return null;
  const record = rule as Record<string, unknown>;
  if (typeof record.answer !== "string") return null;
  if (record.op === "answered" || record.op === "not_answered") {
    return "value" in record ? null : { question: record.answer, op: record.op, value: "" };
  }
  if ((record.op === "equals" || record.op === "not_equals") && typeof record.value === "string") {
    return { question: record.answer, op: record.op, value: record.value };
  }
  return null;
}

function complexRequired(rule: RuleValue): boolean {
  if (!rule || typeof rule !== "object" || Array.isArray(rule)) return false;
  return !("always" in (rule as Record<string, unknown>));
}

export function DraftEditor({
  draft,
  locale,
  copyOnly = false,
  canPublish = false,
}: {
  draft: QuestionnaireDraft;
  locale: string;
  copyOnly?: boolean;
  canPublish?: boolean;
}) {
  const flow: FlowItem[] = draft.pack.sections.flatMap((section) =>
    (section.steps ?? []).flatMap((step) =>
      (step.questions ?? []).map((question) => ({ question, stepKey: step.key })),
    ),
  );
  const [language, setLanguage] = useState<Language>(languageOf(locale));
  const [editing, setEditing] = useState<string | null>(null);
  const [questionKey, setQuestionKey] = useState("");
  const [answerType, setAnswerType] = useState(draft.answer_types[0]?.code ?? "short_text");
  const [labelEn, setLabelEn] = useState("");
  const [labelEs, setLabelEs] = useState("");
  const [helpEn, setHelpEn] = useState("");
  const [helpEs, setHelpEs] = useState("");
  const [required, setRequired] = useState(true);
  const [keepRequired, setKeepRequired] = useState(false);
  const [lookup, setLookup] = useState(draft.pack.lookups?.[0]?.binding ?? "");
  const [options, setOptions] = useState<OptionRow[]>([emptyOption(), emptyOption()]);
  const [useFollow, setUseFollow] = useState(false);
  const [follow, setFollow] = useState<Follow>({ question: "", op: "equals", value: "" });
  const [keepVisibility, setKeepVisibility] = useState(false);
  const [validation, setValidation] = useState<Record<string, unknown>>({});
  const editorRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const scrollToEditor = useRef(false);
  const scrollToFeedback = useRef(false);
  const [message, setMessage] = useState<string | null>(null);
  const [previewOrder, setPreviewOrder] = useState<PreviewQuestion[] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState(false);

  const selected = draft.answer_types.find((item) => item.code === answerType);
  const open = draft.status === "open";
  const hasUnpublishedEdits = draft.has_unpublished_edits ?? draft.revision > 1;
  const showPublishCopy = copyOnly && canPublish && open && hasUnpublishedEdits;
  const base = `/api/admin/case/drafts/${draft.id}`;
  const editingItem = flow.find((item) => item.question.key === editing) ?? null;

  function show(
    payload: { error?: { message?: string; field_errors?: unknown } },
    fallback: string,
  ) {
    setPreviewOrder(null);
    setErrors(formatFieldErrors(payload.error?.field_errors));
    setMessage(payload.error?.message ?? fallback);
    scrollToFeedback.current = true;
  }

  function resetForm() {
    setEditing(null);
    setQuestionKey("");
    setAnswerType(draft.answer_types[0]?.code ?? "short_text");
    setLabelEn("");
    setLabelEs("");
    setHelpEn("");
    setHelpEs("");
    setRequired(true);
    setKeepRequired(false);
    setOptions([emptyOption(), emptyOption()]);
    setUseFollow(false);
    setFollow({ question: "", op: "equals", value: "" });
    setKeepVisibility(false);
    setValidation({});
  }

  function loadQuestion(item: FlowItem) {
    const question = item.question;
    const savedFollow = readFollow(question.visibility);
    setEditing(question.key);
    setQuestionKey(question.key);
    setAnswerType(question.type);
    setLabelEn(question.label?.en ?? "");
    setLabelEs(question.label?.es ?? "");
    setHelpEn(question.help?.en ?? "");
    setHelpEs(question.help?.es ?? "");
    setRequired(requiredSummary(question.required) === "Required");
    setKeepRequired(complexRequired(question.required));
    setLookup(question.lookup ?? draft.pack.lookups?.[0]?.binding ?? "");
    setOptions(
      question.options.length > 0
        ? question.options.map((option) => ({ value: option.value, en: option.label?.en ?? "", es: option.label?.es ?? "" }))
        : [emptyOption(), emptyOption()],
    );
    setUseFollow(savedFollow !== null);
    setFollow(savedFollow ?? { question: "", op: "equals", value: "" });
    setKeepVisibility(question.visibility != null && savedFollow === null);
    setValidation(question.validation ?? {});
    setMessage(null);
    setErrors([]);
    scrollToEditor.current = true;
  }

  useEffect(() => {
    if (!scrollToEditor.current) return;
    scrollToEditor.current = false;
    editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    editorRef.current?.querySelector<HTMLElement>("input:not([disabled]), select, textarea")?.focus();
  }, [editing, labelEn, labelEs, answerType]);

  useEffect(() => {
    if (!scrollToFeedback.current) return;
    scrollToFeedback.current = false;
    feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [message, previewOrder]);

  function questionBody() {
    const help = helpEn.trim() || helpEs.trim() ? { en: helpEn.trim(), es: helpEs.trim() } : null;
    return {
      key: questionKey.trim(),
      type: answerType,
      label: { en: labelEn.trim(), es: labelEs.trim() },
      help,
      required: selected?.accepts_answer ? required : false,
      lookup: selected?.option_source === "lookup" ? lookup : null,
      validation: editing ? validation : {},
      options:
        selected?.option_source === "options"
          ? options
              .filter((option) => option.value.trim())
              .map((option) => ({
                value: option.value.trim(),
                label: { en: option.en.trim(), es: option.es.trim() },
              }))
          : [],
      follow_up: useFollow && follow.question
        ? {
            question: follow.question,
            op: follow.op,
            value: follow.op === "answered" || follow.op === "not_answered" ? null : follow.value.trim(),
          }
        : null,
    };
  }

  async function saveQuestion() {
    if (copyOnly && !editing) return;
    if (!editing) {
      const key = questionKey.trim();
      if (!QUESTION_KEY_PATTERN.test(key)) {
        setErrors([
          "Question key: use at least two lowercase characters (letters, digits, or underscores), starting with a letter.",
        ]);
        setMessage("Enter a valid question key before adding.");
        return;
      }
      if (!labelEn.trim() || !labelEs.trim()) {
        setErrors(["English and Spanish labels are both required."]);
        setMessage("Enter labels in both languages before adding.");
        return;
      }
    } else if (!labelEn.trim() || !labelEs.trim()) {
      setErrors(["English and Spanish labels are both required."]);
      setMessage("Enter labels in both languages before saving.");
      return;
    }
    if ((helpEn.trim() && !helpEs.trim()) || (!helpEn.trim() && helpEs.trim())) {
      setErrors([]);
      setMessage("Help needs both English and Spanish, or leave both empty.");
      return;
    }
    setPending(true);
    setMessage(null);
    setErrors([]);
    const question = copyOnly && editingItem ? { ...questionBody(), key: editingItem.question.key, type: editingItem.question.type } : questionBody();
    const result = editing
      ? await postDraft(`${base}/questions/${editing}`, {
          expected_revision: draft.revision,
          question,
          visibility_unchanged: copyOnly || (keepVisibility && !useFollow),
          required_unchanged: copyOnly || keepRequired,
        })
      : await postDraft(`${base}/questions`, { expected_revision: draft.revision, question });
    setPending(false);
    if (!result.ok) {
      show(result.payload, editing ? "The question could not be saved." : "The question could not be added.");
      return;
    }
    window.location.reload();
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= flow.length) return;
    if (flow[target].stepKey !== flow[index].stepKey) {
      setErrors([]);
      setMessage("This question stays in its saved group. Reorder it with the questions beside it.");
      return;
    }
    const keys = flow.map((item) => item.question.key);
    const [moved] = keys.splice(index, 1);
    keys.splice(target, 0, moved);
    setPending(true);
    const result = await postDraft(`${base}/questions/reorder`, { expected_revision: draft.revision, keys });
    setPending(false);
    if (!result.ok) {
      show(result.payload, "The order could not be saved.");
      return;
    }
    window.location.reload();
  }

  async function checkDraft() {
    setPending(true);
    setPreviewOrder(null);
    const result = await postDraft(`${base}/validate`, {});
    setPending(false);
    if (result.payload.ok) {
      setErrors([]);
      setMessage("This draft is valid and can be published.");
      scrollToFeedback.current = true;
      return;
    }
    const validationErrors = formatFieldErrors(result.payload.errors);
    setPreviewOrder(null);
    setErrors(validationErrors.length > 0 ? validationErrors : ["This draft is not valid yet."]);
    setMessage(validationErrors.length > 0 ? "Fix these issues before publishing." : "This draft is not valid yet.");
    scrollToFeedback.current = true;
  }

  async function previewDraft() {
    setPending(true);
    setPreviewOrder(null);
    const result = await postDraft(`${base}/preview`, { answers: [] });
    setPending(false);
    if (!result.ok) {
      show(result.payload, "The preview could not be built.");
      scrollToFeedback.current = true;
      return;
    }
    const rows: PreviewQuestion[] = (result.payload.entries ?? []).flatMap(
      (entry: { kind?: string; questions?: PreviewQuestion[] }) =>
        entry.kind === "step" && entry.questions ? entry.questions : [],
    );
    setErrors([]);
    setPreviewOrder(rows);
    setMessage(
      rows.length === 0
        ? "No client-visible questions with an empty answer set. Add questions or review visibility rules."
        : `Clients see ${rows.length} questions in this order when no answers are filled in (conditions may change the list later).`,
    );
    scrollToFeedback.current = true;
  }

  function clearFeedback() {
    setMessage(null);
    setPreviewOrder(null);
    setErrors([]);
  }

  async function publishDraft() {
    setPending(true);
    const storageKey = `claro-draft-publish-${draft.id}`;
    const idempotency = sessionStorage.getItem(storageKey) ?? crypto.randomUUID();
    sessionStorage.setItem(storageKey, idempotency);
    const result = await postDraft(`${base}/publish`, { expected_revision: draft.revision }, idempotency);
    setPending(false);
    if (!result.ok || !result.payload.version_id) {
      show(result.payload, "The draft could not be published.");
      return;
    }
    sessionStorage.removeItem(storageKey);
    window.location.assign(`/${locale}/admin/questionnaires/versions/${result.payload.version_id}`);
  }

  const earlier = flow.slice(0, editingItem ? flow.indexOf(editingItem) : flow.length).filter((item) => {
    const spec = draft.answer_types.find((type) => type.code === item.question.type);
    return spec?.accepts_answer;
  });
  const followSource = flow.find((item) => item.question.key === follow.question)?.question;

  const showEditorActions = open && (editing || !copyOnly);

  const renderEditorActions = () => (
      <div className="qv-actions qa-editor-actions">
        <button className="btn btn--primary" type="button" disabled={pending || (copyOnly && !editing)} onClick={() => void saveQuestion()}>
          {copyOnly ? "Save labels and help" : editing ? "Save question" : "Add question"}
        </button>
        {editing && !copyOnly ? (
          <button className="btn" type="button" disabled={pending} onClick={resetForm}>
            Add a different question
          </button>
        ) : null}
        {!copyOnly ? (
          <>
            <button className="btn" type="button" disabled={pending} onClick={() => void checkDraft()}>
              Check draft
            </button>
            <button className="btn" type="button" disabled={pending} onClick={() => void previewDraft()}>
              Preview order
            </button>
            <button className="btn btn--primary" type="button" disabled={pending} onClick={() => void publishDraft()}>
              Publish version
            </button>
          </>
        ) : canPublish && hasUnpublishedEdits ? (
          <>
            <button className="btn" type="button" disabled={pending} onClick={() => void checkDraft()}>
              Check draft
            </button>
            <button className="btn btn--primary" type="button" disabled={pending} onClick={() => void publishDraft()}>
              Publish version
            </button>
          </>
        ) : null}
      </div>
  );

  return (
    <div className="qa">
      <header className="qa-header">
        <div>
          <h2 className="qa-title">{textOf(draft.pack.title, language, draft.code)}</h2>
          <div className="qa-meta">
            <span className="qa-chip">Draft</span>
            <span className="qa-chip">Revision {draft.revision}</span>
            {draft.pack.synthetic ? <span className="qa-chip qa-chip--warn">Synthetic test content</span> : null}
          </div>
          <p className="qa-note">
            Question flow, in source order. Conditions decide which questions a client sees. Clients do not see groups.
          </p>
        </div>
        <div className="qa-lang" role="group" aria-label="Language">
          <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
          <button type="button" aria-pressed={language === "es"} onClick={() => setLanguage("es")}>ES</button>
        </div>
      </header>

      {showEditorActions ? (
        <div className="qa-editor-toolbar">{renderEditorActions()}</div>
      ) : null}

      {message || previewOrder || errors.length > 0 ? (
        <section
          ref={feedbackRef}
          className="panel qa-feedback"
          aria-live="polite"
          aria-label="Draft actions feedback"
        >
          <div className="panel-header qa-feedback-header">
            <h2>{previewOrder ? "Preview order" : "Status"}</h2>
            <button type="button" className="btn" onClick={clearFeedback}>
              Dismiss
            </button>
          </div>
          <div className="panel-body">
            {message ? <p className="qa-feedback-message">{message}</p> : null}
            {previewOrder && previewOrder.length > 0 ? (
              <ol className="qa-preview-order">
                {previewOrder.map((question, index) => (
                  <li key={question.key}>
                    <span className="qa-preview-order-label">
                      {index + 1}. {textOf(question.label ?? undefined, language, readableKey(question.key))}
                    </span>
                    <span className="qa-question-meta">
                      {answerTypeLabel(question.type)} · <code>{question.key}</code>
                    </span>
                  </li>
                ))}
              </ol>
            ) : null}
            {errors.length > 0 ? (
              <ul className="qa-feedback-errors">
                {errors.map((error, index) => (
                  <li key={`${error}-${index}`}>{error}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="panel qa-main">
        <div className="panel-header"><h2>Question flow</h2></div>
        <div className="panel-body">
          {flow.length === 0 ? (
            <p className="qa-note">{copyOnly ? "This draft has no questions yet." : "No questions yet. Add the first one below."}</p>
          ) : null}
          {copyOnly && open && !editing ? (
            <p className="qa-note">Choose a question below to edit its English and Spanish label and help.</p>
          ) : null}
          <ol className="qa-flow">
            {flow.map((item, index) => (
              <li key={item.question.key} className={editing === item.question.key ? "qa-flow-item qa-flow-item--open" : "qa-flow-item"}>
                <button type="button" className="qa-question-button" onClick={() => loadQuestion(item)}>
                  <span className="qa-question-text">
                    {index + 1}. {textOf(item.question.label, language, readableKey(item.question.key))}
                  </span>
                  <span className="qa-question-meta">
                    {answerTypeLabel(item.question.type)} · {requiredSummary(item.question.required)} · {visibilitySummary(item.question.visibility)}
                  </span>
                </button>
                {open ? (
                  <div className="qa-flow-move">
                    <button type="button" className="btn btn--primary" disabled={pending} onClick={() => loadQuestion(item)}>
                      {copyOnly ? "Edit copy" : "Edit"}
                    </button>
                    {!copyOnly ? (
                      <>
                        <button type="button" className="btn" disabled={pending || index === 0} onClick={() => void move(index, -1)}>Up</button>
                        <button type="button" className="btn" disabled={pending || index === flow.length - 1} onClick={() => void move(index, 1)}>Down</button>
                      </>
                    ) : null}
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {copyOnly && canPublish && open && !hasUnpublishedEdits ? (
        <section className="panel qa-publish-copy qa-publish-copy--waiting">
          <div className="panel-header">
            <h2>Publish copy changes</h2>
          </div>
          <div className="panel-body">
            <p className="qa-note">
              Save at least one label or help change first. Each save is recorded in the audit log under Questionnaires and cases.
            </p>
          </div>
        </section>
      ) : null}
      {showPublishCopy ? (
        <section className="panel qa-publish-copy">
          <div className="panel-header">
            <h2>Publish copy changes</h2>
          </div>
          <div className="panel-body">
            <p className="qa-note">
              This draft has saved copy edits (revision {draft.revision}). Publish creates the next live version for new questionnaires.
              Clients and firms already in progress keep the version they started. Publish is recorded in the audit log.
            </p>
            <div className="qv-actions">
              <button className="btn" type="button" disabled={pending} onClick={() => void checkDraft()}>Check draft</button>
              <button className="btn btn--primary" type="button" disabled={pending} onClick={() => void publishDraft()}>
                Publish version
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {open && (editing || !copyOnly) ? (
        <div className="qv-form qa-add" id="question-editor" ref={editorRef} tabIndex={-1}>
          <h3>{copyOnly ? "Edit label and help" : editing ? "Edit question" : "Add a question"}</h3>
          <p className="qa-note">
            {copyOnly
              ? "Only English and Spanish labels and help can be changed. Type, options, visibility, and order stay as saved."
              : editing
                ? "The key stays the same, so answers already saved for it still match."
                : "A new question is added at the end of the flow. No group is required."}
          </p>
          {!copyOnly ? (
            <>
              <label>
                Question key
                <input
                  value={questionKey}
                  disabled={editing !== null}
                  onChange={(event) => setQuestionKey(event.target.value)}
                  placeholder="sample_extra_note"
                  aria-describedby="question-key-hint"
                />
                <p className="qa-note" id="question-key-hint">
                  Lowercase letters, digits, and underscores only (at least two characters). Example:{" "}
                  <code>live_extra_note</code>.
                </p>
              </label>
              <label>
                Answer type
                <select value={answerType} onChange={(event) => setAnswerType(event.target.value)}>
                  {draft.answer_types.map((item) => (
                    <option key={item.code} value={item.code}>{answerTypeLabel(item.code)}</option>
                  ))}
                </select>
              </label>
            </>
          ) : editingItem ? (
            <p className="qa-note">
              {readableKey(editingItem.question.key)} · {answerTypeLabel(editingItem.question.type)}
            </p>
          ) : null}
          <label>
            English label
            <input value={labelEn} onChange={(event) => setLabelEn(event.target.value)} />
          </label>
          <label>
            Spanish label
            <input value={labelEs} onChange={(event) => setLabelEs(event.target.value)} />
          </label>
          <label>
            English help (optional)
            <input value={helpEn} onChange={(event) => setHelpEn(event.target.value)} />
          </label>
          <label>
            Spanish help (optional)
            <input value={helpEs} onChange={(event) => setHelpEs(event.target.value)} />
          </label>
          {!copyOnly && selected?.accepts_answer ? (
            <label className="qv-check">
              <input
                type="checkbox"
                checked={required}
                onChange={(event) => {
                  setRequired(event.target.checked);
                  setKeepRequired(false);
                }}
              />
              Required
            </label>
          ) : null}
          {!copyOnly && keepRequired ? <p className="qa-note">This question is required only in some cases. Leave Required unchanged to keep that rule.</p> : null}
          {!copyOnly && selected?.option_source === "lookup" ? (
            <label>
              Lookup
              <select value={lookup} onChange={(event) => setLookup(event.target.value)}>
                {(draft.pack.lookups ?? []).map((item) => (
                  <option key={item.binding} value={item.binding}>{item.binding}</option>
                ))}
              </select>
            </label>
          ) : null}
          {!copyOnly && selected?.option_source === "options" ? (
            <div>
              <div>Choices (at least two)</div>
              {options.map((option, index) => (
                <div key={index} className="qv-option-row">
                  <input placeholder="value" value={option.value} onChange={(event) => {
                    const next = [...options];
                    next[index] = { ...option, value: event.target.value };
                    setOptions(next);
                  }} />
                  <input placeholder="English" value={option.en} onChange={(event) => {
                    const next = [...options];
                    next[index] = { ...option, en: event.target.value };
                    setOptions(next);
                  }} />
                  <input placeholder="Spanish" value={option.es} onChange={(event) => {
                    const next = [...options];
                    next[index] = { ...option, es: event.target.value };
                    setOptions(next);
                  }} />
                </div>
              ))}
              <button className="btn" type="button" onClick={() => setOptions([...options, emptyOption()])}>Add a choice</button>
            </div>
          ) : null}
          {!copyOnly ? (
          <label className="qv-check">
            <input
              type="checkbox"
              checked={useFollow}
              onChange={(event) => {
                setUseFollow(event.target.checked);
                if (event.target.checked) setKeepVisibility(false);
              }}
            />
            Show only after an earlier answer
          </label>
          ) : null}
          {!copyOnly && keepVisibility && !useFollow ? (
            <p className="qa-note">A saved condition is kept. Turn on the follow-up above to replace it.</p>
          ) : null}
          {!copyOnly && useFollow ? (
            <div className="qa-follow">
              <label>
                Earlier question
                <select value={follow.question} onChange={(event) => setFollow({ ...follow, question: event.target.value })}>
                  <option value="">Choose a question</option>
                  {earlier.map((item) => (
                    <option key={item.question.key} value={item.question.key}>
                      {textOf(item.question.label, language, readableKey(item.question.key))}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Condition
                <select
                  value={follow.op}
                  onChange={(event) => setFollow({ ...follow, op: event.target.value as Follow["op"] })}
                >
                  <option value="equals">is</option>
                  <option value="not_equals">is not</option>
                  <option value="answered">is answered</option>
                  <option value="not_answered">is not answered</option>
                </select>
              </label>
              {follow.op === "equals" || follow.op === "not_equals" ? (
                followSource && (followSource.type === "yes_no" || followSource.options.length > 0) ? (
                  <label>
                    Value
                    <select value={follow.value} onChange={(event) => setFollow({ ...follow, value: event.target.value })}>
                      <option value="">Choose a value</option>
                      {(followSource.type === "yes_no"
                        ? [{ value: "yes", label: { en: "Yes", es: "Sí" } }, { value: "no", label: { en: "No", es: "No" } }]
                        : followSource.options
                      ).map((option) => (
                        <option key={option.value} value={option.value}>{textOf(option.label, language, option.value)}</option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <label>
                    Value
                    <input value={follow.value} onChange={(event) => setFollow({ ...follow, value: event.target.value })} />
                  </label>
                )
              ) : null}
            </div>
          ) : null}
          {renderEditorActions()}
        </div>
      ) : (
        <p className="qa-note">This draft is {draft.status}. Open the published questionnaire to start another draft.</p>
      )}

      <details className="qa-advanced">
        <summary>Grouping (optional)</summary>
        <div className="qa-advanced-body">
          <p className="qa-note">
            Groups are not required and are not shown to clients. Form names, form numbers and PDF field mappings are separate configuration.
          </p>
          {draft.pack.sections.map((section) => (
            <p key={section.key} className="qa-note">
              {textOf(section.title, language, readableKey(section.key))}:{" "}
              {section.steps.map((step) => textOf(step.title, language, readableKey(step.key))).join(", ")}
            </p>
          ))}
          <p className="qa-note">{draft.visibility}</p>
        </div>
      </details>
      {draft.status === "published" && draft.published_version_id ? (
        <p><a href={`/${locale}/admin/questionnaires/versions/${draft.published_version_id}`}>Open the published version</a></p>
      ) : null}
    </div>
  );
}
