"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IconButton } from "@/components/admin/IconButton";
import {
  answerTypeLabel,
  formMappingSummary,
  languageOf,
  questionHasBranching,
  readableKey,
  requiredSummary,
  textOf,
  visibilitySummary,
  type FormCoverageRow,
  type Language,
} from "@/components/admin/questionnaireText";
import type { DraftQuestion, QuestionnaireDraft, RuleValue } from "@/lib/admin";
import { adminQuestionnaireCopy } from "@/modules/m4-locale";

type OptionRow = { value: string; en: string; es: string };
type Follow = { question: string; op: "equals" | "not_equals" | "answered" | "not_answered"; value: string };
type FlowItem = { question: DraftQuestion; stepKey: string };
type PreviewQuestion = { key: string; type: string; label?: { en?: string; es?: string } | null };

const emptyOption = (): OptionRow => ({ value: "", en: "", es: "" });

const QUESTION_KEY_PATTERN = /^[a-z][a-z0-9_]{1,62}$/;
const QUESTIONS_PAGE_SIZE = 25;

function packQuestionKeys(pack: QuestionnaireDraft["pack"]): string[] {
  return pack.sections.flatMap((section) =>
    (section.steps ?? []).flatMap((step) => (step.questions ?? []).map((question) => question.key)),
  );
}

function followOptionLabel(
  option: { value: string; label?: { en?: string; es?: string } | null },
  language: Language,
  yesNo: boolean,
): string {
  if (yesNo) {
    return textOf(option.label, language, option.value);
  }
  const label = textOf(option.label, language, option.value);
  if (!label || label === option.value) {
    return option.value;
  }
  const short = label.length > 52 ? `${label.slice(0, 49)}…` : label;
  return `${option.value} — ${short}`;
}

function normalizeFollowValue(
  source: DraftQuestion | undefined,
  op: Follow["op"],
  raw: string,
): { value: string; error?: string } {
  const trimmed = raw.trim();
  if (op === "answered" || op === "not_answered") {
    return { value: trimmed };
  }
  if (!source) {
    return { value: trimmed };
  }
  if (source.type === "yes_no") {
    const lower = trimmed.toLowerCase();
    if (lower === "yes" || lower === "no") return { value: lower };
    return { value: trimmed, error: 'Choose Yes or No for a yes/no question.' };
  }
  const options = source.options ?? [];
  if (options.length === 0) {
    return { value: trimmed };
  }
  for (const option of options) {
    if (option.value === trimmed) {
      return { value: option.value };
    }
    const en = option.label?.en?.trim();
    const es = option.label?.es?.trim();
    if (trimmed === en || trimmed === es) {
      return { value: option.value };
    }
  }
  const allowed = options.map((option) => option.value).join(", ");
  return {
    value: trimmed,
    error: `Use an option value (${allowed}), not the full label text.`,
  };
}

function packQuestionMap(pack: QuestionnaireDraft["pack"]): Map<string, DraftQuestion> {
  const map = new Map<string, DraftQuestion>();
  for (const section of pack.sections ?? []) {
    for (const step of section.steps ?? []) {
      for (const question of step.questions ?? []) {
        map.set(question.key, question);
      }
    }
  }
  return map;
}

function questionPageWindow(current: number, count: number) {
  const start = Math.max(1, Math.min(current - 2, count - 4));
  const end = Math.min(count, Math.max(start, 1) + 4);
  const first = Math.max(1, end - 4);
  const pages: number[] = [];
  for (let number = first; number <= end; number += 1) pages.push(number);
  return pages;
}

function QuestionListPager({
  page,
  pageCount,
  total,
  pageSize,
  disabled,
  onPage,
}: {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  disabled?: boolean;
  onPage: (page: number) => void;
}) {
  if (total === 0) return null;
  const start = page * pageSize;
  const current = page + 1;
  const pages = questionPageWindow(current, pageCount);

  return (
    <nav className="pager qa-flow-pager" aria-label="Question pages">
      <span className="pager-range">
        Showing {start + 1}–{Math.min(start + pageSize, total)} of {total} questions
      </span>
      {pageCount > 1 ? (
        <span className="pager-links">
          <button
            type="button"
            className="pager-link"
            disabled={disabled || page === 0}
            onClick={() => onPage(page - 1)}
          >
            Previous
          </button>
          {pages.map((number) =>
            number === current ? (
              <span key={number} className="pager-link pager-link--current" aria-current="page">
                {number}
              </span>
            ) : (
              <button key={number} type="button" className="pager-link" disabled={disabled} onClick={() => onPage(number - 1)}>
                {number}
              </button>
            ),
          )}
          <button
            type="button"
            className="pager-link"
            disabled={disabled || page >= pageCount - 1}
            onClick={() => onPage(page + 1)}
          >
            Next
          </button>
        </span>
      ) : null}
    </nav>
  );
}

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
  compose = false,
}: {
  draft: QuestionnaireDraft;
  locale: string;
  copyOnly?: boolean;
  canPublish?: boolean;
  /** Add-question page. On success, return to the draft list. */
  compose?: boolean;
}) {
  const revisionRef = useRef(draft.revision);
  const [orderKeys, setOrderKeys] = useState(() => packQuestionKeys(draft.pack));
  const [livePack, setLivePack] = useState(draft.pack);
  useEffect(() => {
    revisionRef.current = draft.revision;
    setOrderKeys(packQuestionKeys(draft.pack));
    setLivePack(draft.pack);
  }, [draft.id, draft.revision, draft.pack]);
  const questionMap = useMemo(() => packQuestionMap(livePack), [livePack]);
  const flow: FlowItem[] = useMemo(
    () =>
      orderKeys
        .filter((key) => questionMap.has(key))
        .map((key) => ({ question: questionMap.get(key)!, stepKey: "flow" })),
    [orderKeys, questionMap],
  );
  const [formCoverage, setFormCoverage] = useState<Record<string, FormCoverageRow> | null>(null);
  useEffect(() => {
    let cancelled = false;
    void fetch("/admin/questionnaire-form-coverage.json")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (!cancelled && payload && typeof payload === "object" && !Array.isArray(payload)) {
          setFormCoverage(payload as Record<string, FormCoverageRow>);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  const [language, setLanguage] = useState<Language>(languageOf(locale));
  const de = adminQuestionnaireCopy(language);
  const [branchingOnly, setBranchingOnly] = useState(false);
  const [hideWebsitePrequal, setHideWebsitePrequal] = useState(true);
  const [listSearch, setListSearch] = useState("");
  const isWebsitePrequal = useCallback(
    (key: string) => key.startsWith("wp_") || formCoverage?.[key]?.screenshot === "website_prequal",
    [formCoverage],
  );
  const listFlow = useMemo(() => {
    let items = flow;
    if (hideWebsitePrequal) {
      items = items.filter((item) => !isWebsitePrequal(item.question.key));
    }
    if (branchingOnly) {
      items = items.filter((item) => questionHasBranching(item.question.visibility, formCoverage?.[item.question.key]));
    }
    return items;
  }, [branchingOnly, flow, formCoverage, hideWebsitePrequal, isWebsitePrequal]);
  const searchedFlow = useMemo(() => {
    const needle = listSearch.trim().toLowerCase();
    if (!needle) return listFlow;
    return listFlow.filter((item) => {
      const label = textOf(item.question.label, language, item.question.key).toLowerCase();
      const key = item.question.key.toLowerCase();
      const shot = (formCoverage?.[item.question.key]?.screenshot ?? "").toLowerCase();
      return label.includes(needle) || key.includes(needle) || shot.includes(needle);
    });
  }, [formCoverage, language, listFlow, listSearch]);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [naming, setNaming] = useState(false);
  const [nameEn, setNameEn] = useState(draft.pack.title?.en ?? "");
  const [nameEs, setNameEs] = useState(draft.pack.title?.es ?? "");
  const [listPage, setListPage] = useState(0);
  const [overKey, setOverKey] = useState<string | null>(null);
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [dropHint, setDropHint] = useState<{ key: string; after: boolean } | null>(null);
  const [positionEditKey, setPositionEditKey] = useState<string | null>(null);
  const [positionValue, setPositionValue] = useState("");
  const [reorderNote, setReorderNote] = useState<string | null>(null);
  const dragKey = useRef<string | null>(null);
  const dragSourceRef = useRef<string | null>(null);
  const dropHintRef = useRef<{ key: string; after: boolean } | null>(null);
  const flowListRef = useRef<HTMLOListElement>(null);
  const pageCount = Math.max(1, Math.ceil(searchedFlow.length / QUESTIONS_PAGE_SIZE));
  const safePage = Math.min(listPage, pageCount - 1);
  const pageStart = safePage * QUESTIONS_PAGE_SIZE;
  const pageItems = searchedFlow.slice(pageStart, pageStart + QUESTIONS_PAGE_SIZE);
  const listPageStorageKey = `claro-draft-qpage-${draft.id}`;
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
  const [insertAfterKey, setInsertAfterKey] = useState("");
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
    setAdding(false);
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
    setInsertAfterKey("");
    setKeepVisibility(false);
    setValidation({});
  }

  function startAdd() {
    resetForm();
    setAdding(true);
    scrollToEditor.current = true;
  }

  function loadQuestion(item: FlowItem) {
    setAdding(false);
    const question = item.question;
    const savedFollow = readFollow(question.visibility);
    setEditing(question.key);
    setQuestionKey(question.key);
    setAnswerType(question.type);
    setLabelEn(question.label?.en ?? "");
    setLabelEs(question.label?.es ?? "");
    setHelpEn(question.help?.en ?? "");
    setHelpEs(question.help?.es ?? "");
    setRequired(requiredSummary(question.required, language) === de.rules.required);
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
    if (!adding || insertAfterKey) return;
    if (follow.question === "claro_what_are_the_grounds_for_divorce") {
      setInsertAfterKey(follow.question);
    }
  }, [adding, follow.question, insertAfterKey]);

  useEffect(() => {
    if (!scrollToEditor.current) return;
    scrollToEditor.current = false;
    editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    editorRef.current?.querySelector<HTMLElement>("input:not([disabled]), select, textarea")?.focus();
  }, [editing, adding, labelEn, labelEs, answerType]);

  useEffect(() => {
    if (!scrollToFeedback.current) return;
    scrollToFeedback.current = false;
    feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [message, previewOrder]);

  useEffect(() => {
    const saved = sessionStorage.getItem(listPageStorageKey);
    if (saved !== null) {
      const parsed = Number(saved);
      if (Number.isFinite(parsed) && parsed >= 0) setListPage(parsed);
      sessionStorage.removeItem(listPageStorageKey);
    }
  }, [listPageStorageKey]);

  useEffect(() => {
    if (listPage >= pageCount) setListPage(Math.max(0, pageCount - 1));
  }, [listPage, pageCount]);

  useEffect(() => {
    dropHintRef.current = dropHint;
  }, [dropHint]);

  useEffect(() => {
    if (!draggingKey) return;
    function autoScroll(event: DragEvent) {
      const margin = 88;
      const step = 18;
      if (event.clientY < margin) window.scrollBy({ top: -step });
      else if (event.clientY > window.innerHeight - margin) window.scrollBy({ top: step });
    }
    window.addEventListener("dragover", autoScroll);
    return () => window.removeEventListener("dragover", autoScroll);
  }, [draggingKey]);

  function keysAtPosition(keys: string[], key: string, positionOneBased: number): string[] | null {
    const from = keys.indexOf(key);
    if (from < 0) return null;
    const to = Math.min(keys.length - 1, Math.max(0, Math.floor(positionOneBased) - 1));
    if (from === to) return null;
    const next = [...keys];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
  }

  function keysBeforeTarget(keys: string[], movedKey: string, targetKey: string, after: boolean): string[] | null {
    if (movedKey === targetKey) return null;
    const targetIndex = keys.indexOf(targetKey);
    if (targetIndex < 0) return null;
    const insertOneBased = after ? targetIndex + 2 : targetIndex + 1;
    return keysAtPosition(keys, movedKey, insertOneBased);
  }

  function questionBody() {
    const help = helpEn.trim() || helpEs.trim() ? { en: helpEn.trim(), es: helpEs.trim() } : null;
    const parent = flow.find((item) => item.question.key === follow.question)?.question;
    const followValue =
      useFollow && follow.question && follow.op !== "answered" && follow.op !== "not_answered"
        ? normalizeFollowValue(parent, follow.op, follow.value)
        : { value: follow.value.trim() };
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
            value: follow.op === "answered" || follow.op === "not_answered" ? null : followValue.value,
          }
        : null,
      _followError: followValue.error,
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
    const body = questionBody();
    if (body._followError) {
      setErrors([body._followError]);
      setMessage("Fix the follow-up condition before saving.");
      return;
    }
    setPending(true);
    setMessage(null);
    setErrors([]);
    const { _followError: _drop, ...questionPayload } = body;
    const question =
      copyOnly && editingItem
        ? { ...questionPayload, key: editingItem.question.key, type: editingItem.question.type }
        : questionPayload;
    const result = editing
      ? await postDraft(`${base}/questions/${editing}`, {
          expected_revision: revisionRef.current,
          question,
          visibility_unchanged: copyOnly || (keepVisibility && !useFollow),
          required_unchanged: copyOnly || keepRequired,
        })
      : await postDraft(`${base}/questions`, {
          expected_revision: revisionRef.current,
          question,
          ...(insertAfterKey.trim() ? { after_question_key: insertAfterKey.trim() } : {}),
        });
    setPending(false);
    if (!result.ok) {
      show(result.payload, editing ? "The question could not be saved." : "The question could not be added.");
      return;
    }
    if (compose && !editing) {
      window.location.assign(`/${locale}/admin/questionnaires/drafts/${draft.id}`);
      return;
    }
    window.location.reload();
  }

  async function removeQuestion(key: string, label: string) {
    if (!window.confirm(`Delete “${label}”? This cannot be undone on this draft.`)) return;
    setPending(true);
    const result = await postDraft(`${base}/questions/${key}/remove`, { expected_revision: revisionRef.current });
    setPending(false);
    if (!result.ok) {
      show(result.payload, "The question could not be deleted.");
      return;
    }
    window.location.reload();
  }

  function rememberListPage(page: number) {
    sessionStorage.setItem(listPageStorageKey, String(Math.max(0, page)));
  }

  function changeListPage(page: number) {
    setListPage(Math.min(Math.max(0, page), pageCount - 1));
    setPositionEditKey(null);
  }

  function reorderFailed(message: string) {
    scrollToFeedback.current = true;
    setErrors([]);
    setMessage(message);
  }

  async function applyOrder(keys: string[], keepPage = safePage) {
    const keysNow = orderKeys;
    if (keys.length === keysNow.length && keys.every((key, index) => key === keysNow[index])) {
      reorderFailed("That question is already in that position.");
      return;
    }
    setPending(true);
    setReorderNote("Saving question order…");
    try {
      const result = await postDraft(`${base}/questions/reorder`, {
        expected_revision: revisionRef.current,
        keys,
      });
      if (!result.ok) {
        show(result.payload, "The order could not be saved.");
        return;
      }
      const payload = result.payload as {
        revision?: number;
        pack?: QuestionnaireDraft["pack"];
        order_warnings?: string[];
      };
      if (payload.pack && typeof payload.revision === "number") {
        revisionRef.current = payload.revision;
        setOrderKeys(packQuestionKeys(payload.pack));
        setLivePack(payload.pack);
        changeListPage(keepPage);
        setPositionEditKey(null);
        const warnings = payload.order_warnings ?? [];
        if (warnings.length > 0) {
          setErrors(warnings);
          setMessage(
            "Order saved. Some questions now appear before others they depend on. Fix those rules or order before you publish.",
          );
        } else {
          setErrors([]);
          setMessage("Question order saved.");
        }
        scrollToFeedback.current = true;
        return;
      }
      setPositionEditKey(null);
      rememberListPage(keepPage);
      window.location.reload();
    } finally {
      setPending(false);
      setDraggingKey(null);
      dragKey.current = null;
      dragSourceRef.current = null;
      setOverKey(null);
      setDropHint(null);
      setReorderNote(null);
    }
  }

  async function dropOn(fromKey: string, toKey: string, after: boolean) {
    if (!fromKey || fromKey === toKey || copyOnly) return;
    const ordered = keysBeforeTarget(orderKeys, fromKey, toKey, after);
    if (!ordered) {
      reorderFailed("Could not work out the new order. Try Move to # instead.");
      return;
    }
    await applyOrder(ordered, safePage);
  }

  async function moveToPosition(key: string) {
    const position = parseInt(positionValue, 10);
    if (!Number.isFinite(position) || position < 1 || position > orderKeys.length) {
      reorderFailed(`Enter a position between 1 and ${orderKeys.length}.`);
      return;
    }
    const ordered = keysAtPosition(orderKeys, key, position);
    if (!ordered) {
      setPositionEditKey(null);
      reorderFailed("That question is already at that position.");
      return;
    }
    const targetPage = Math.floor((position - 1) / QUESTIONS_PAGE_SIZE);
    setPositionEditKey(null);
    await applyOrder(ordered, targetPage);
  }

  async function saveTitle() {
    if (!nameEn.trim() || !nameEs.trim()) {
      setErrors([]);
      setMessage("Enter the questionnaire name in English and Spanish.");
      return;
    }
    setPending(true);
    setMessage(null);
    setErrors([]);
    const response = await fetch(`${base}/title`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-claro-csrf": "1" },
      body: JSON.stringify({
        expected_revision: revisionRef.current,
        title: { en: nameEn.trim(), es: nameEs.trim() },
      }),
    });
    const payload = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      const hint =
        response.status === 404
          ? " Restart the Case API: bash scripts/restart-case-api.sh (from the clarolegal repo)."
          : "";
      show(payload, `The name could not be saved.${hint}`);
      return;
    }
    setNaming(false);
    window.location.reload();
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
    const result = await postDraft(`${base}/publish`, { expected_revision: revisionRef.current }, idempotency);
    setPending(false);
    if (!result.ok || !result.payload.version_id) {
      show(result.payload, "The draft could not be published.");
      return;
    }
    sessionStorage.removeItem(storageKey);
    window.location.assign(`/${locale}/admin/questionnaires`);
  }

  const earlier = flow.slice(0, editingItem ? flow.indexOf(editingItem) : flow.length).filter((item) => {
    const spec = draft.answer_types.find((type) => type.code === item.question.type);
    return spec?.accepts_answer;
  });
  const followSource = flow.find((item) => item.question.key === follow.question)?.question;

  const formOpen = open && (Boolean(editing) || adding || compose);

  const questionForm = (
    <div className="qv-form qa-add qa-editor-sheet" id="question-editor" ref={editorRef} tabIndex={-1}>
      {compose ? (
        <p className="qa-note">
          <a className="admin-link" href={`/${locale}/admin/questionnaires/drafts/${draft.id}`}>Back to questions</a>
        </p>
      ) : null}
      <div className="qa-editor-sheet-head">
        <h3>{copyOnly ? "Edit label and help" : editing ? "Edit question" : "Add a question"}</h3>
        <button className="btn" type="button" disabled={pending} onClick={resetForm}>
          Close
        </button>
      </div>
      <p className="qa-note">
        {copyOnly
          ? "Only English and Spanish labels and help can be changed. Type, options, visibility, and order stay as saved."
          : editing
            ? "The key stays the same, so answers already saved for it still match."
            : "Use Place in flow to put a new question after a specific one. You can drag rows or use Move to # to place a question anywhere outside the per-child block."}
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
          {!editing ? (
            <label>
              Place in flow
              <select value={insertAfterKey} onChange={(event) => setInsertAfterKey(event.target.value)}>
                <option value="">At the end of the questionnaire</option>
                {flow.map((item) => (
                  <option key={item.question.key} value={item.question.key}>
                    Right after: {textOf(item.question.label, language, readableKey(item.question.key))}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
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
          <div className="qv-option-row qv-option-head" aria-hidden="true">
            <span>Value</span>
            <span>English label</span>
            <span>Spanish label</span>
          </div>
          {options.map((option, index) => (
            <div key={index} className="qv-option-row">
              <input placeholder="value (e.g. a)" value={option.value} onChange={(event) => {
                const next = [...options];
                next[index] = { ...option, value: event.target.value };
                setOptions(next);
              }} />
              <input placeholder="English" aria-label={`Choice ${index + 1} English label`} value={option.en} onChange={(event) => {
                const next = [...options];
                next[index] = { ...option, en: event.target.value };
                setOptions(next);
              }} />
              <input placeholder="Spanish" aria-label={`Choice ${index + 1} Spanish label`} value={option.es} onChange={(event) => {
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
        This question depends on an earlier answer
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
                    <option key={option.value} value={option.value}>
                      {followOptionLabel(option, language, followSource.type === "yes_no")}
                    </option>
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
          {follow.op === "equals" || follow.op === "not_equals" ? (
            followSource && followSource.type !== "yes_no" && (followSource.options?.length ?? 0) > 0 ? (
              <p className="qa-note">Stored value is the letter or code before the dash (e.g. <code>a</code> for no-fault).</p>
            ) : null
          ) : null}
        </div>
      ) : null}
      <div className="qv-actions qa-editor-actions">
        <button className="btn btn--primary" type="button" disabled={pending} onClick={() => void saveQuestion()}>
          {editing ? "Save question" : "Add question"}
        </button>
        <button className="btn" type="button" disabled={pending} onClick={resetForm}>Cancel</button>
      </div>
    </div>
  );

  return (
    <div className="qa">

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

      {!compose ? (
      <section className={`panel qa-main${formOpen && !compose ? " qa-main--editor-open" : ""}`}>
        <div className="panel-header">
          <div className="qa-name">
            {naming ? (
              <div className="qa-name-edit">
                <input value={nameEn} aria-label="English name" onChange={(event) => setNameEn(event.target.value)} />
                <input value={nameEs} aria-label="Spanish name" onChange={(event) => setNameEs(event.target.value)} />
                <button className="btn btn--primary" type="button" disabled={pending} onClick={() => void saveTitle()}>Save</button>
                <button className="btn" type="button" disabled={pending} onClick={() => setNaming(false)}>Cancel</button>
              </div>
            ) : (
              <h2 className="panel-title-row">
                <span>{textOf(draft.pack.title, language, draft.code)}</span>
                {!copyOnly && open ? (
                  <button className="icon-btn" type="button" aria-label="Edit questionnaire name" title="Edit name" onClick={() => setNaming(true)}>
                    <svg viewBox="0 0 24 24" aria-hidden width="18" height="18">
                      <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
                    </svg>
                  </button>
                ) : null}
              </h2>
            )}
          </div>
          <div className="row-actions">
            <div className="qa-lang" role="group" aria-label="Language">
              <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
              <button type="button" aria-pressed={language === "es"} onClick={() => setLanguage("es")}>ES</button>
            </div>
            <label className="qa-branching-filter">
              <input
                type="checkbox"
                checked={hideWebsitePrequal}
                onChange={(event) => {
                  setHideWebsitePrequal(event.target.checked);
                  setListPage(0);
                }}
              />
              Workbook only (hide website prequal)
            </label>
            <label className="qa-branching-filter">
              <input
                type="checkbox"
                checked={branchingOnly}
                onChange={(event) => {
                  setBranchingOnly(event.target.checked);
                  setListPage(0);
                }}
              />
              Branching only
            </label>
            <label className="qa-list-search">
              <span className="sr-only">Find a question</span>
              <input
                type="search"
                className="admin-input"
                placeholder="Find key or prompt (e.g. prepare)"
                value={listSearch}
                onChange={(event) => {
                  setListSearch(event.target.value);
                  setListPage(0);
                }}
              />
            </label>
            {canPublish && open ? (
              <button className="btn" type="button" disabled={pending} onClick={() => void publishDraft()}>Publish</button>
            ) : null}
            {!copyOnly && open ? (
              <button className="btn btn--primary" type="button" onClick={startAdd}>Add question</button>
            ) : null}
          </div>
        </div>
        {formOpen && !compose ? questionForm : null}
        <div className="panel-body">
          {!copyOnly && open && flow.length > 1 ? (
            <p className="qa-note qa-reorder-hint">
              Drag the handle to reorder, or use <strong>Move to #</strong> with the overall position (1–{flow.length}).
              Question <strong>#1</strong> becomes its own first client step after you save order and publish.
            </p>
          ) : null}
          {reorderNote ? <p className="qa-reorder-status" aria-live="polite">{reorderNote}</p> : null}
          {flow.length === 0 ? (
            <p className="qa-note">{copyOnly ? "This draft has no questions yet." : "No questions yet."}</p>
          ) : null}
          {formCoverage ? (
            <p className="qa-note">
              {/* Form mapping loaded for {Object.keys(formCoverage).length} workbook keys (screenshots + court forms).*/}
            {/*  {hideWebsitePrequal ? ` Workbook list: ${listFlow.length} questions.` : null}*/}
              {branchingOnly ? " Branching filter on." : null}
              {listSearch.trim() ? ` Search matches ${searchedFlow.length} of ${listFlow.length}.` : null}
            </p>
          ) : null}
          <QuestionListPager
            page={safePage}
            pageCount={pageCount}
            total={searchedFlow.length}
            pageSize={QUESTIONS_PAGE_SIZE}
            disabled={pending}
            onPage={changeListPage}
          />
          <ol
            className={`qa-flow${draggingKey ? " qa-flow--dragging" : ""}`}
            ref={flowListRef}
            onDragOver={(event) => {
              if (copyOnly || !dragKey.current) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
            }}
          >
            {pageItems.map((item) => {
              const globalIndex = flow.findIndex((entry) => entry.question.key === item.question.key);
              const coverageLine = formMappingSummary(formCoverage?.[item.question.key]);
              return (
              <li
                key={item.question.key}
                className={`qa-flow-item${editing === item.question.key ? " qa-flow-item--open" : ""}${overKey === item.question.key ? " qa-flow-item--over" : ""}${dropHint?.key === item.question.key && !dropHint.after ? " qa-flow-item--drop-before" : ""}${dropHint?.key === item.question.key && dropHint.after ? " qa-flow-item--drop-after" : ""}`}
                onDragOver={(event) => {
                  if (copyOnly || !dragKey.current) return;
                  event.preventDefault();
                  event.stopPropagation();
                  event.dataTransfer.dropEffect = "move";
                  const rect = event.currentTarget.getBoundingClientRect();
                  const after = event.clientY > rect.top + rect.height / 2;
                  const hint = { key: item.question.key, after };
                  setDropHint(hint);
                  setOverKey(item.question.key);
                }}
                onDragLeave={(event) => {
                  const next = event.relatedTarget;
                  if (next instanceof Node && event.currentTarget.contains(next)) return;
                  setOverKey((value) => (value === item.question.key ? null : value));
                  setDropHint((value) => (value?.key === item.question.key ? null : value));
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  const fromKey =
                    dragSourceRef.current || dragKey.current || event.dataTransfer.getData("text/plain");
                  const hint = dropHintRef.current;
                  dragKey.current = null;
                  dragSourceRef.current = null;
                  setOverKey(null);
                  setDropHint(null);
                  setDraggingKey(null);
                  if (!fromKey) return;
                  if (!hint || hint.key !== item.question.key) {
                    void dropOn(fromKey, item.question.key, false);
                    return;
                  }
                  void dropOn(fromKey, item.question.key, hint.after);
                }}
              >
                {!copyOnly && open ? (
                  <span
                    className="icon-btn qa-drag"
                    draggable={!pending}
                    role="button"
                    tabIndex={0}
                    aria-label="Drag to reorder"
                    title="Drag to reorder on this page, or use Move to # for other positions"
                    onDragStart={(event) => {
                      if (pending) {
                        event.preventDefault();
                        return;
                      }
                      dragSourceRef.current = item.question.key;
                      dragKey.current = item.question.key;
                      setDraggingKey(item.question.key);
                      event.dataTransfer.setData("text/plain", item.question.key);
                      event.dataTransfer.effectAllowed = "move";
                    }}
                    onDragEnd={() => {
                      dragKey.current = null;
                      setDraggingKey(null);
                      setOverKey(null);
                      setDropHint(null);
                    }}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden width="18" height="18">
                      <path fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" d="M9 7h.01M15 7h.01M9 12h.01M15 12h.01M9 17h.01M15 17h.01" />
                    </svg>
                  </span>
                ) : null}
                <button type="button" className="qa-question-button" onClick={() => loadQuestion(item)}>
                  <span className="qa-question-text">
                    {globalIndex + 1}. {textOf(item.question.label, language, readableKey(item.question.key))}
                  </span>
                  <span className="qa-question-meta">
                    {answerTypeLabel(item.question.type)} · {requiredSummary(item.question.required)} · {visibilitySummary(item.question.visibility)}
                    {coverageLine ? ` · ${coverageLine}` : null}
                  </span>
                </button>
                {open ? (
                  <div className="qa-flow-move">
                    {!copyOnly && positionEditKey === item.question.key ? (
                      <form
                        className="qa-move-to"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void moveToPosition(item.question.key);
                        }}
                      >
                        <label className="qa-move-to-label">
                          <span className="visually-hidden">Move to position</span>
                          <input
                            type="number"
                            min={1}
                            max={flow.length}
                            value={positionValue}
                            disabled={pending}
                            aria-label={`Move to position (1–${flow.length})`}
                            onChange={(event) => setPositionValue(event.target.value)}
                          />
                        </label>
                        <button className="btn btn--primary" type="submit" disabled={pending}>
                          Go
                        </button>
                        <button
                          className="btn"
                          type="button"
                          disabled={pending}
                          onClick={() => setPositionEditKey(null)}
                        >
                          Cancel
                        </button>
                      </form>
                    ) : !copyOnly ? (
                      <button
                        className="btn qa-move-to-btn"
                        type="button"
                        disabled={pending}
                        title={`Jump to position 1–${flow.length}`}
                        onClick={() => {
                          setPositionEditKey(item.question.key);
                          setPositionValue(String(globalIndex + 1));
                        }}
                      >
                        Move to #
                      </button>
                    ) : null}
                    <IconButton
                      name="edit"
                      label={copyOnly ? "Edit wording" : "Edit question"}
                      disabled={pending}
                      onClick={() => loadQuestion(item)}
                    />
                    {!copyOnly ? (
                      <IconButton
                        name="delete"
                        tone="danger"
                        label="Delete question"
                        disabled={pending}
                        onClick={() => void removeQuestion(item.question.key, textOf(item.question.label, language, readableKey(item.question.key)))}
                      />
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
            })}
          </ol>
          <QuestionListPager
            page={safePage}
            pageCount={pageCount}
            total={searchedFlow.length}
            pageSize={QUESTIONS_PAGE_SIZE}
            disabled={pending}
            onPage={changeListPage}
          />
        </div>
      </section>
      ) : null}

      {compose && formOpen ? questionForm : null}
      {!open && !formOpen ? (
        <p className="qa-note">This draft is {draft.status}. It can no longer be edited.</p>
      ) : null}
    </div>
  );
}
