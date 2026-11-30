"use client";

import { useEffect, useRef, useState } from "react";
import type { DraftQuestion, QuestionnaireDraft, RuleValue } from "@/lib/adminTypes";
import {
  adminCopyForRoute,
  adminQuestionnaireCopy,
  questionnaireAdminLanguageOf,
  questionnaireAdminTextOf,
  questionnaireAnswerTypeLabel,
  questionnaireReadableKey,
  questionnaireRequiredSummary,
  questionnaireVisibilitySummary,
  type QuestionnaireAdminLanguage,
} from "@/modules/m4-locale";

const answerTypeLabel = questionnaireAnswerTypeLabel;
const languageOf = questionnaireAdminLanguageOf;
const readableKey = questionnaireReadableKey;
const requiredSummary = questionnaireRequiredSummary;
const textOf = questionnaireAdminTextOf;
const visibilitySummary = questionnaireVisibilitySummary;
type Language = QuestionnaireAdminLanguage;

type OptionRow = { value: string; en: string; es: string };
type Follow = { question: string; op: "equals" | "not_equals" | "answered" | "not_answered"; value: string };
type FlowItem = { question: DraftQuestion; stepKey: string };
type PreviewQuestion = { key: string; type: string; label?: { en?: string; es?: string } | null };

const emptyOption = (): OptionRow => ({ value: "", en: "", es: "" });

const QUESTION_KEY_PATTERN = /^[a-z][a-z0-9_]{1,62}$/;

function formatFieldErrors(raw: unknown, language: Language): string[] {
  const display = adminQuestionnaireCopy(language).answerDisplay;
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object" && "field" in item) {
      const field = String((item as { field?: string }).field ?? "field");
      const code = String((item as { code?: string }).code ?? "").replaceAll("_", " ").toLowerCase();
      return display.fieldInvalid(field, code);
    }
    return display.invalidField;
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
  const language: Language = languageOf(locale);
  const portal = adminCopyForRoute(locale);
  const act = portal.actions;
  const dr = portal.draft;
  const de = adminQuestionnaireCopy(language);
  const rules = de.rules;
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
    setErrors(formatFieldErrors(payload.error?.field_errors, language));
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
    setRequired(requiredSummary(question.required, language) === rules.required);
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
        setErrors([de.draftEditor.questionKeyInvalid]);
        setMessage(de.draftEditor.questionKeyInvalidMsg);
        return;
      }
      if (!labelEn.trim() || !labelEs.trim()) {
        setErrors([de.draftEditor.labelsBothRequired]);
        setMessage(de.draftEditor.labelsBothRequiredAdd);
        return;
      }
    } else if (!labelEn.trim() || !labelEs.trim()) {
      setErrors([de.draftEditor.labelsBothRequired]);
      setMessage(de.draftEditor.labelsBothRequiredSave);
      return;
    }
    if ((helpEn.trim() && !helpEs.trim()) || (!helpEn.trim() && helpEs.trim())) {
      setErrors([]);
      setMessage(de.draftEditor.helpBothOrEmpty);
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
      show(result.payload, editing ? de.draftEditor.questionSaveFailed : de.draftEditor.questionAddFailed);
      return;
    }
    window.location.reload();
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= flow.length) return;
    if (flow[target].stepKey !== flow[index].stepKey) {
      setErrors([]);
      setMessage(de.draftEditor.reorderGroupBound);
      return;
    }
    const keys = flow.map((item) => item.question.key);
    const [moved] = keys.splice(index, 1);
    keys.splice(target, 0, moved);
    setPending(true);
    const result = await postDraft(`${base}/questions/reorder`, { expected_revision: draft.revision, keys });
    setPending(false);
    if (!result.ok) {
      show(result.payload, de.draftEditor.reorderFailed);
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
      setMessage(de.draftEditor.draftValid);
      scrollToFeedback.current = true;
      return;
    }
    const validationErrors = formatFieldErrors(result.payload.errors, language);
    setPreviewOrder(null);
    setErrors(validationErrors.length > 0 ? validationErrors : [de.draftEditor.draftInvalid]);
    setMessage(validationErrors.length > 0 ? de.draftEditor.fixBeforePublish : de.draftEditor.draftInvalid);
    scrollToFeedback.current = true;
  }

  async function previewDraft() {
    setPending(true);
    setPreviewOrder(null);
    const result = await postDraft(`${base}/preview`, { answers: [] });
    setPending(false);
    if (!result.ok) {
      show(result.payload, de.draftEditor.previewFailed);
      scrollToFeedback.current = true;
      return;
    }
    const rows: PreviewQuestion[] = (result.payload.entries ?? []).flatMap(
      (entry: { kind?: string; questions?: PreviewQuestion[] }) =>
        entry.kind === "step" && entry.questions ? entry.questions : [],
    );
    setErrors([]);
    setPreviewOrder(rows);
    setMessage(rows.length === 0 ? de.draftEditor.previewEmpty : de.draftEditor.previewCount(rows.length));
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
      show(result.payload, de.draftEditor.publishFailed);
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
          {copyOnly ? dr.saveCopy : editing ? dr.saveQuestion : dr.addQuestion}
        </button>
        {editing && !copyOnly ? (
          <button className="btn" type="button" disabled={pending} onClick={resetForm}>
            {dr.addDifferent}
          </button>
        ) : null}
        {!copyOnly ? (
          <>
            <button className="btn" type="button" disabled={pending} onClick={() => void checkDraft()}>
              {dr.checkDraft}
            </button>
            <button className="btn" type="button" disabled={pending} onClick={() => void previewDraft()}>
              {dr.previewOrder}
            </button>
            <button className="btn btn--primary" type="button" disabled={pending} onClick={() => void publishDraft()}>
              {dr.publishVersion}
            </button>
          </>
        ) : canPublish && hasUnpublishedEdits ? (
          <>
            <button className="btn" type="button" disabled={pending} onClick={() => void checkDraft()}>
              {dr.checkDraft}
            </button>
            <button className="btn btn--primary" type="button" disabled={pending} onClick={() => void publishDraft()}>
              {dr.publishVersion}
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
            <span className="qa-chip">{dr.chipDraft}</span>
            <span className="qa-chip">{dr.chipRevision(draft.revision)}</span>
            {draft.pack.synthetic ? <span className="qa-chip qa-chip--warn">{dr.chipSynthetic}</span> : null}
          </div>
          <p className="qa-note">{dr.flowIntro}</p>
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
          aria-label={de.draftEditor.feedbackAriaLabel}
        >
          <div className="panel-header qa-feedback-header">
            <h2>{previewOrder ? dr.feedbackPreview : dr.feedbackStatus}</h2>
            <button type="button" className="btn" onClick={clearFeedback}>
              {act.dismiss}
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
                      {answerTypeLabel(question.type, language)} · <code>{question.key}</code>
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
        <div className="panel-header"><h2>{dr.flowTitle}</h2></div>
        <div className="panel-body">
          {flow.length === 0 ? (
            <p className="qa-note">{copyOnly ? dr.emptyFlowCopy : dr.emptyFlow}</p>
          ) : null}
          {copyOnly && open && !editing ? (
            <p className="qa-note">{dr.pickQuestionCopy}</p>
          ) : null}
          <ol className="qa-flow">
            {flow.map((item, index) => (
              <li key={item.question.key} className={editing === item.question.key ? "qa-flow-item qa-flow-item--open" : "qa-flow-item"}>
                <button type="button" className="qa-question-button" onClick={() => loadQuestion(item)}>
                  <span className="qa-question-text">
                    {index + 1}. {textOf(item.question.label, language, readableKey(item.question.key))}
                  </span>
                  <span className="qa-question-meta">
                    {answerTypeLabel(item.question.type, language)} · {requiredSummary(item.question.required, language)} ·{" "}
                    {visibilitySummary(item.question.visibility, language)}
                  </span>
                </button>
                {open ? (
                  <div className="qa-flow-move">
                    <button type="button" className="btn btn--primary" disabled={pending} onClick={() => loadQuestion(item)}>
                      {copyOnly ? act.editCopy : act.edit}
                    </button>
                    {!copyOnly ? (
                      <>
                        <button type="button" className="btn" disabled={pending || index === 0} onClick={() => void move(index, -1)}>{act.up}</button>
                        <button type="button" className="btn" disabled={pending || index === flow.length - 1} onClick={() => void move(index, 1)}>{act.down}</button>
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
            <h2>{de.draftEditor.publishCopyTitle}</h2>
          </div>
          <div className="panel-body">
            <p className="qa-note">{de.draftEditor.publishCopyWaitBody}</p>
          </div>
        </section>
      ) : null}
      {showPublishCopy ? (
        <section className="panel qa-publish-copy">
          <div className="panel-header">
            <h2>{de.draftEditor.publishCopyTitle}</h2>
          </div>
          <div className="panel-body">
            <p className="qa-note">{de.draftEditor.publishCopyReadyBody(draft.revision)}</p>
            <div className="qv-actions">
              <button className="btn" type="button" disabled={pending} onClick={() => void checkDraft()}>{dr.checkDraft}</button>
              <button className="btn btn--primary" type="button" disabled={pending} onClick={() => void publishDraft()}>
                {dr.publishVersion}
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {open && (editing || !copyOnly) ? (
        <div className="qv-form qa-add" id="question-editor" ref={editorRef} tabIndex={-1}>
          <h3>
            {copyOnly ? de.draftEditor.formTitleEditCopy : editing ? de.draftEditor.formTitleEdit : de.draftEditor.formTitleAdd}
          </h3>
          <p className="qa-note">
            {copyOnly ? de.draftEditor.formIntroCopy : editing ? de.draftEditor.formIntroEdit : de.draftEditor.formIntroAdd}
          </p>
          {!copyOnly ? (
            <>
              <label>
                {de.draftEditor.questionKeyLabel}
                <input
                  value={questionKey}
                  disabled={editing !== null}
                  onChange={(event) => setQuestionKey(event.target.value)}
                  placeholder="sample_extra_note"
                  aria-describedby="question-key-hint"
                />
                <p className="qa-note" id="question-key-hint">
                  {de.draftEditor.questionKeyHint} <code>live_extra_note</code>.
                </p>
              </label>
              <label>
                {de.draftEditor.answerTypeLabel}
                <select value={answerType} onChange={(event) => setAnswerType(event.target.value)}>
                  {draft.answer_types.map((item) => (
                    <option key={item.code} value={item.code}>
                      {answerTypeLabel(item.code, language)}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : editingItem ? (
            <p className="qa-note">
              {readableKey(editingItem.question.key)} · {answerTypeLabel(editingItem.question.type, language)}
            </p>
          ) : null}
          <label>
            {de.draftEditor.englishLabel}
            <input value={labelEn} onChange={(event) => setLabelEn(event.target.value)} />
          </label>
          <label>
            {de.draftEditor.spanishLabel}
            <input value={labelEs} onChange={(event) => setLabelEs(event.target.value)} />
          </label>
          <label>
            {de.draftEditor.englishHelp}
            <input value={helpEn} onChange={(event) => setHelpEn(event.target.value)} />
          </label>
          <label>
            {de.draftEditor.spanishHelp}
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
              {de.draftEditor.requiredLabel}
            </label>
          ) : null}
          {!copyOnly && keepRequired ? <p className="qa-note">{de.draftEditor.requiredConditionalNote}</p> : null}
          {!copyOnly && selected?.option_source === "lookup" ? (
            <label>
              {de.draftEditor.lookupLabel}
              <select value={lookup} onChange={(event) => setLookup(event.target.value)}>
                {(draft.pack.lookups ?? []).map((item) => (
                  <option key={item.binding} value={item.binding}>{item.binding}</option>
                ))}
              </select>
            </label>
          ) : null}
          {!copyOnly && selected?.option_source === "options" ? (
            <div>
              <div>{de.draftEditor.choicesHeading}</div>
              {options.map((option, index) => (
                <div key={index} className="qv-option-row">
                  <input placeholder={de.draftEditor.valuePlaceholder} value={option.value} onChange={(event) => {
                    const next = [...options];
                    next[index] = { ...option, value: event.target.value };
                    setOptions(next);
                  }} />
                  <input placeholder={de.draftEditor.enPlaceholder} value={option.en} onChange={(event) => {
                    const next = [...options];
                    next[index] = { ...option, en: event.target.value };
                    setOptions(next);
                  }} />
                  <input placeholder={de.draftEditor.esPlaceholder} value={option.es} onChange={(event) => {
                    const next = [...options];
                    next[index] = { ...option, es: event.target.value };
                    setOptions(next);
                  }} />
                </div>
              ))}
              <button className="btn" type="button" onClick={() => setOptions([...options, emptyOption()])}>
                {de.draftEditor.addChoice}
              </button>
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
            {de.draftEditor.followCheckbox}
          </label>
          ) : null}
          {!copyOnly && keepVisibility && !useFollow ? (
            <p className="qa-note">{de.draftEditor.followKeepVisibility}</p>
          ) : null}
          {!copyOnly && useFollow ? (
            <div className="qa-follow">
              <label>
                {de.draftEditor.followEarlierQuestion}
                <select value={follow.question} onChange={(event) => setFollow({ ...follow, question: event.target.value })}>
                  <option value="">{de.draftEditor.followChooseQuestion}</option>
                  {earlier.map((item) => (
                    <option key={item.question.key} value={item.question.key}>
                      {textOf(item.question.label, language, readableKey(item.question.key))}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {de.draftEditor.followCondition}
                <select
                  value={follow.op}
                  onChange={(event) => setFollow({ ...follow, op: event.target.value as Follow["op"] })}
                >
                  <option value="equals">{de.draftEditor.followOps.equals}</option>
                  <option value="not_equals">{de.draftEditor.followOps.not_equals}</option>
                  <option value="answered">{de.draftEditor.followOps.answered}</option>
                  <option value="not_answered">{de.draftEditor.followOps.not_answered}</option>
                </select>
              </label>
              {follow.op === "equals" || follow.op === "not_equals" ? (
                followSource && (followSource.type === "yes_no" || followSource.options.length > 0) ? (
                  <label>
                    {de.draftEditor.followValue}
                    <select value={follow.value} onChange={(event) => setFollow({ ...follow, value: event.target.value })}>
                      <option value="">{de.draftEditor.followChooseValue}</option>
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
                    {de.draftEditor.followValue}
                    <input value={follow.value} onChange={(event) => setFollow({ ...follow, value: event.target.value })} />
                  </label>
                )
              ) : null}
            </div>
          ) : null}
          {renderEditorActions()}
        </div>
      ) : (
        <p className="qa-note">{de.draftEditor.draftClosed(draft.status)}</p>
      )}

      <details className="qa-advanced">
        <summary>{de.draftEditor.groupingSummary}</summary>
        <div className="qa-advanced-body">
          <p className="qa-note">{de.draftEditor.groupingBody}</p>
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
        <p>
          <a href={`/${locale}/admin/questionnaires/versions/${draft.published_version_id}`}>{de.draftEditor.openPublishedVersion}</a>
        </p>
      ) : null}
    </div>
  );
}
