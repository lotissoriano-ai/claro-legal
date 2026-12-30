"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CaseDocuments } from "@/components/matters/CaseDocuments";
import {
  addressIncomplete,
  fieldKey,
  personNameIncomplete,
  problemSummary,
} from "@/components/questionnaire/questionnaireMessages";
import { useQuestionnaireDisplay, type Localized } from "@/modules/m4-locale";

type Option = { value: string; label: Localized };
type Question = {
  key: string;
  type: string;
  label: Localized;
  help: Localized | null;
  required: boolean;
  options: Option[];
  validation: Record<string, unknown>;
  answer: unknown;
  valid: boolean;
  reason: string | null;
  controls_others?: boolean;
};
type StepEntry = {
  kind: "step";
  id: string;
  title: Localized;
  section: string;
  section_title: Localized;
  section_intro: Localized | null;
  group: string | null;
  instance_id: string | null;
  complete: boolean;
  questions: Question[];
};
type GroupEntry = {
  kind: "group";
  id: string;
  group: string;
  label: Localized;
  section: string;
  section_title: Localized;
  section_intro: Localized | null;
  parent_instance_id: string | null;
  instances: { id: string; number: number }[];
  min_items: number;
  max_items: number;
  can_add: boolean;
  complete: boolean;
};
type Entry = StepEntry | GroupEntry;
type Progress = { required_total: number; required_answered: number; percent: number; complete: boolean };
type QuestionnaireState = {
  revision: number;
  questionnaire: { title: Localized; version: number; synthetic: boolean };
  entries: Entry[];
  progress: Progress;
  resume_entry: string | null;
  first_incomplete: string | null;
};
type ApiError = { code?: string; message?: string; revision?: number; field_errors?: FieldError[] };
type FieldError = { field: string; instance_id?: string | null; code: string; question?: string };
type Pending = {
  body: {
    base_revision: number;
    idempotency_key: string;
    entry: string | null;
    changes: { question: string; instance: string | null; value: unknown }[];
    add_instances: { ref: string; group: string; parent_instance_id: string | null }[];
    remove_instances: string[];
  };
  keys: string[];
};
type SaveStatus = "idle" | "saving" | "saved" | "retrying" | "failed";

const DEBOUNCE_MS = 500;
const RETRY_DELAYS_MS = [1000, 2000, 4000, 8000, 15000];
const PERIOD_KEYS = ["weekly", "every_two_weeks", "twice_monthly", "monthly", "yearly"] as const;
const NAME_PART_KEYS = ["first", "middle", "last"] as const;
const ADDRESS_PART_KEYS = ["line1", "line2", "city", "state", "postal_code"] as const;

function clientFacingHelp(help: Question["help"], pick: (value: Localized | null | undefined) => string): string | null {
  const text = help ? pick(help) : "";
  return text || null;
}

type LocalDraftSnapshot = {
  revision: number;
  questionnaireVersion?: number;
  current: string | null;
  subStep?: number;
  drafts: Record<string, unknown>;
};

type FlatStep = { entryId: string; questionKey: string | null };

function answerableQuestions(entry: StepEntry): Question[] {
  return entry.questions.filter((question) => question.type !== "info");
}

/** Case statuses in which the server refuses changes to the answers. */
const LOCKED_STATUSES = new Set(["generating", "complete"]);

const SOLO_TYPES = new Set(["long_text", "address", "calculator_result"]);
const MAX_PAIRED_CHOICES = 4;

/** Questions that need room get a screen to themselves; the rest are stacked two to a screen. */
function pairable(question: Question): boolean {
  if (SOLO_TYPES.has(question.type)) return false;
  if (["single_choice", "multi_choice"].includes(question.type) && question.options.length > MAX_PAIRED_CHOICES) return false;
  return true;
}

/**
 * A step's answerable questions split into screens of one or two. A question that shows or hides
 * later ones is never first in a pair: its answer could replace the question below it mid-screen.
 */
function stepScreens(entry: StepEntry): Question[][] {
  const answerable = answerableQuestions(entry);
  const screens: Question[][] = [];
  for (let index = 0; index < answerable.length; ) {
    const question = answerable[index];
    const partner = answerable[index + 1];
    if (partner && !question.controls_others && pairable(question) && pairable(partner)) {
      screens.push([question, partner]);
      index += 2;
    } else {
      screens.push([question]);
      index += 1;
    }
  }
  return screens;
}

function screenCount(entry: Entry): number {
  return entry.kind === "step" ? Math.max(1, stepScreens(entry).length) : 1;
}

function screenIndexOf(entry: StepEntry, key: string): number {
  return stepScreens(entry).findIndex((screen) =>
    screen.some((question) => fieldKey(question.key, entry.instance_id) === key),
  );
}

function flattenAnswerSteps(entries: Entry[]): FlatStep[] {
  const flat: FlatStep[] = [];
  for (const item of entries) {
    if (item.kind === "group") {
      flat.push({ entryId: item.id, questionKey: null });
      continue;
    }
    const screens = stepScreens(item);
    if (screens.length === 0) {
      flat.push({ entryId: item.id, questionKey: null });
      continue;
    }
    for (const screen of screens) {
      flat.push({ entryId: item.id, questionKey: screen[0].key });
    }
  }
  return flat;
}

function questionsToShow(entry: StepEntry, subStep: number): Question[] {
  const screens = stepScreens(entry);
  if (screens.length === 0) return entry.questions;
  return screens[subStep] ?? screens[screens.length - 1];
}

function firstOpenSubStep(entry: StepEntry, drafts: Record<string, unknown>, localErrors: Record<string, string>): number {
  const screens = stepScreens(entry);
  for (let index = 0; index < screens.length; index += 1) {
    if (blocking({ ...entry, questions: screens[index] }, drafts, localErrors).length > 0) return index;
  }
  return 0;
}

function localDraftKey(matterId: string) {
  return `claro-qn-drafts:${matterId}`;
}

function readLocalDraft(matterId: string): LocalDraftSnapshot | null {
  try {
    const raw = sessionStorage.getItem(localDraftKey(matterId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalDraftSnapshot;
    if (!parsed || typeof parsed !== "object" || !parsed.drafts) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeLocalDraft(matterId: string, snapshot: LocalDraftSnapshot) {
  try {
    sessionStorage.setItem(localDraftKey(matterId), JSON.stringify(snapshot));
  } catch {
    /* private mode or quota */
  }
}

function clearLocalDraft(matterId: string) {
  try {
    sessionStorage.removeItem(localDraftKey(matterId));
  } catch {
    /* private mode */
  }
}

function splitKey(key: string): [string, string | null] {
  const pipe = key.indexOf("|");
  if (pipe === -1) return [key, null];
  const instance = key.slice(pipe + 1);
  return [key.slice(0, pipe), instance ? instance : null];
}

function draftFrom(question: Question): unknown {
  const answer = question.answer;
  switch (question.type) {
    case "person_name":
      return answer ?? { first: "", middle: "", last: "" };
    case "address":
      return answer ?? { line1: "", line2: "", city: "", state: "", postal_code: "" };
    case "money_period":
      return answer ?? { amount: "", period: "" };
    case "multi_choice":
      return answer ?? [];
    case "integer":
      return answer === null || answer === undefined ? "" : String(answer);
    case "sensitive_id":
      return "";
    default:
      return answer ?? "";
  }
}

/** Value to send, or an error code that keeps it from being sent. */
function wireValue(type: string, draft: unknown): { value: unknown } | { error: string } {
  if (type === "integer") {
    const text = String(draft ?? "").trim();
    if (!text) return { value: null };
    if (!/^-?\d{1,10}$/.test(text)) return { error: "NOT_WHOLE_NUMBER" };
    return { value: Number(text) };
  }
  if (type === "multi_choice") {
    const items = (draft as string[]) ?? [];
    return { value: items.length ? items : null };
  }
  if (draft && typeof draft === "object") {
    const parts = draft as Record<string, string>;
    return { value: Object.values(parts).some((part) => part && part.trim()) ? parts : null };
  }
  const text = String(draft ?? "");
  return { value: text.trim() ? text : null };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sameAsSaved(question: Question, draft: unknown): boolean {
  if (question.type === "sensitive_id") return String(draft ?? "") === "";
  if (question.type === "integer") {
    return String(draft ?? "") === (question.answer === null || question.answer === undefined ? "" : String(question.answer));
  }
  if (question.type === "multi_choice") {
    return JSON.stringify(draft ?? []) === JSON.stringify(question.answer ?? []);
  }
  if (draft && typeof draft === "object") {
    return JSON.stringify(draft) === JSON.stringify(question.answer ?? {});
  }
  return String(draft ?? "") === String(question.answer ?? "");
}

function blocking(entry: Entry, drafts: Record<string, unknown>, localErrors: Record<string, string>) {
  if (entry.kind === "group") {
    return entry.instances.length < entry.min_items ? [{ key: `group|${entry.group}`, code: "MIN_ITEMS" }] : [];
  }
  const found: { key: string; code: string }[] = [];
  for (const question of entry.questions) {
    if (question.type === "info") continue;
    const key = fieldKey(question.key, entry.instance_id);
    if (localErrors[key]) {
      found.push({ key, code: localErrors[key] });
      continue;
    }
    const draft = key in drafts ? drafts[key] : draftFrom(question);
    const wired = wireValue(question.type, draft);
    if ("error" in wired) {
      found.push({ key, code: wired.error });
      continue;
    }
    if (question.required && wired.value === null) {
      let code = "REQUIRED";
      if (question.type === "person_name") code = "NAME_INCOMPLETE";
      else if (question.type === "address") code = "ADDRESS_INCOMPLETE";
      else if (question.type === "multi_choice") code = "REQUIRED_MULTI";
      else if (["yes_no", "single_choice", "lookup_choice"].includes(question.type)) code = "REQUIRED_CHOICE";
      else if (question.type === "date") code = "REQUIRED_DATE";
      else if (["integer", "decimal"].includes(question.type)) code = "REQUIRED_NUMBER";
      found.push({ key, code });
      continue;
    }
    if (question.required && question.type === "person_name" && personNameIncomplete(wired.value)) {
      found.push({ key, code: "NAME_INCOMPLETE" });
      continue;
    }
    if (question.required && question.type === "address" && addressIncomplete(wired.value)) {
      found.push({ key, code: "ADDRESS_INCOMPLETE" });
      continue;
    }
    if (
      wired.value !== null &&
      question.answer !== null &&
      !question.valid &&
      question.reason &&
      sameAsSaved(question, draft)
    ) {
      found.push({ key, code: question.reason });
    }
  }
  return found;
}

function focusField(key: string) {
  const node = document.querySelector<HTMLElement>(`[data-field="${CSS.escape(key)}"]`);
  const target = node?.querySelector<HTMLElement>("input, textarea, select") ?? node;
  target?.focus();
  node?.scrollIntoView({ block: "center" });
}

export function QuestionnaireRunner({
  matterId,
  locale,
  matterStatus,
  documentsEnabled,
  exitHref,
}: {
  matterId: string;
  locale: string;
  matterStatus: string;
  /** False where the documents service is not deployed. */
  documentsEnabled: boolean;
  exitHref: string;
}) {
  const router = useRouter();
  const { lang, ui, notices, pick, message } = useQuestionnaireDisplay(locale);
  const endpoint = `/api/matters/${matterId}/questionnaire`;

  const [phase, setPhase] = useState<"loading" | "not_started" | "ready" | "error">("loading");
  const [canStart, setCanStart] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [state, setState] = useState<QuestionnaireState | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [notice, setNotice] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  /** Generating documents locks the answers. The documents list knows sooner than the page's case status. */
  const [documentsLocked, setDocumentsLocked] = useState<boolean | null>(null);
  const locked = documentsLocked ?? LOCKED_STATUSES.has(matterStatus);
  const done = finished || locked;
  const [busy, setBusy] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [paused, setPaused] = useState<{ section: string; step: string } | null>(null);
  const [subStep, setSubStep] = useState(0);
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());

  const revision = useRef(0);
  const draftsRef = useRef(drafts);
  const types = useRef<Record<string, string>>({});
  const dirty = useRef(new Set<string>());
  const structural = useRef<Pending["body"]["add_instances"]>([]);
  const removals = useRef<string[]>([]);
  const pending = useRef<Pending | null>(null);
  const inflight = useRef<Promise<boolean> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentRef = useRef<string | null>(null);
  const refCounter = useRef(0);
  const welcomed = useRef(false);
  const pendingRestore = useRef(false);
  const phaseRef = useRef(phase);
  const pausedRef = useRef(paused);
  const doneRef = useRef(done);
  const lockedRef = useRef(locked);
  const opened = useRef(false);
  const pendingSubStep = useRef<number | null>(null);
  const subStepRef = useRef(subStep);
  const stateRef = useRef(state);
  const validKeys = useRef(new Set<string>());

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    doneRef.current = done;
  }, [done]);
  useEffect(() => {
    lockedRef.current = locked;
    if (!locked) return;
    dirty.current.clear();
    structural.current = [];
    removals.current = [];
    pending.current = null;
    clearLocalDraft(matterId);
    setNotice(null);
    setStatus("idle");
  }, [locked, matterId]);

  useEffect(() => {
    draftsRef.current = drafts;
  }, [drafts]);
  useEffect(() => {
    currentRef.current = current;
  }, [current]);
  useEffect(() => {
    subStepRef.current = subStep;
  }, [subStep]);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  /** The ref moves with the state so a save in the same tick records the new screen, not the old one. */
  const moveToSubStep = useCallback((target: number) => {
    subStepRef.current = target;
    setSubStep(target);
  }, []);

  const markUnsavedVisibleDirty = useCallback(() => {
    const entries = stateRef.current?.entries ?? [];
    const currentId = currentRef.current;
    const entry = entries.find((item) => item.id === currentId);
    if (!entry || entry.kind !== "step") return;
    for (const question of questionsToShow(entry, subStepRef.current)) {
      if (question.type === "info") continue;
      const key = fieldKey(question.key, entry.instance_id);
      const draft = key in draftsRef.current ? draftsRef.current[key] : draftFrom(question);
      if (!sameAsSaved(question, draft)) {
        dirty.current.add(key);
      }
    }
  }, []);

  const adopt = useCallback((next: QuestionnaireState, resetDrafts: boolean) => {
    revision.current = next.revision;
    setState(next);
    // A finished questionnaire opens on its documents, not on the questions again.
    if (!opened.current) {
      opened.current = true;
      if (next.progress.complete) setFinished(true);
    }
    if (!welcomed.current && next.revision > 0) {
      welcomed.current = true;
      const welcomeKey = `claro-qn-welcome:${matterId}`;
      let seen = false;
      try {
        seen = sessionStorage.getItem(welcomeKey) === "1";
        sessionStorage.setItem(welcomeKey, "1");
      } catch {
        seen = false;
      }
      if (!seen) setWelcome(true);
    }
    let local = lockedRef.current ? null : readLocalDraft(matterId);
    if (
      local?.questionnaireVersion !== undefined &&
      local.questionnaireVersion !== next.questionnaire.version
    ) {
      try {
        sessionStorage.removeItem(localDraftKey(matterId));
      } catch {
        /* ignore */
      }
      local = null;
      dirty.current.clear();
      setErrors({});
      setNotice(null);
    }
    const merged = { ...draftsRef.current };
    const known = new Set<string>();
    const serverQuestions = new Map<string, Question>();
    let restored = false;
    for (const entry of next.entries) {
      if (entry.kind !== "step") continue;
      for (const question of entry.questions) {
        if (question.type === "info") continue;
        const key = fieldKey(question.key, entry.instance_id);
        known.add(key);
        serverQuestions.set(key, question);
        types.current[key] = question.type;
        const untouched = !dirty.current.has(key) && !pending.current?.keys.includes(key);
        if (!(key in merged) || (resetDrafts && untouched)) {
          merged[key] = draftFrom(question);
        }
      }
    }
    validKeys.current = known;
    for (const key of [...dirty.current]) {
      if (!known.has(key)) dirty.current.delete(key);
    }
    for (const key of Object.keys(merged)) {
      if (!known.has(key)) delete merged[key];
    }
    if (resetDrafts && local?.drafts) {
      for (const [key, value] of Object.entries(local.drafts)) {
        const question = serverQuestions.get(key);
        if (!question) continue;
        if (sameAsSaved(question, value)) {
          if (resetDrafts || !dirty.current.has(key)) merged[key] = value;
          continue;
        }
        merged[key] = value;
        dirty.current.add(key);
        restored = true;
      }
    }
    draftsRef.current = merged;
    setDrafts(merged);
    const visible = next.entries.map((entry) => entry.id);
    const serverResume =
      next.resume_entry && visible.includes(next.resume_entry) ? next.resume_entry : null;
    const serverNext =
      next.first_incomplete && visible.includes(next.first_incomplete)
        ? next.first_incomplete
        : null;
    const localStep = local?.current && visible.includes(local.current) ? local.current : null;
    const nextStep = (() => {
      if (localStep) return localStep;
      if (currentRef.current && visible.includes(currentRef.current)) return currentRef.current;
      return serverNext ?? serverResume ?? visible[0] ?? null;
    })();
    currentRef.current = nextStep;
    setCurrent(nextStep);
    const stepEntry = next.entries.find((item) => item.id === nextStep && item.kind === "step") as StepEntry | undefined;
    const restoredSub =
      pendingSubStep.current ??
      (local?.current === nextStep && typeof local.subStep === "number"
        ? local.subStep
        : stepEntry
          ? firstOpenSubStep(stepEntry, merged, {})
          : 0);
    pendingSubStep.current = null;
    moveToSubStep(restoredSub);
    if (!lockedRef.current) writeLocalDraft(matterId, {
      revision: next.revision,
      questionnaireVersion: next.questionnaire.version,
      current: nextStep,
      subStep: restoredSub,
      drafts: merged,
    });
    if (restored) {
      pendingRestore.current = true;
    }
  }, [matterId, moveToSubStep]);

  const reload = useCallback(async () => {
    const response = await fetch(endpoint, { cache: "no-store" });
    if (response.status === 409) {
      const body = (await response.json().catch(() => ({}))) as { error?: { can_start?: boolean } };
      setCanStart(body.error?.can_start !== false);
      setPhase("not_started");
      return false;
    }
    if (!response.ok) {
      if (response.status === 503) {
        const body = (await response.json().catch(() => ({}))) as {
          error?: { code?: string };
        };
        const code = body.error?.code;
        setLoadError(
          code === "DEPENDENCY_UNAVAILABLE"
            ? notices.loadCaseServiceDown
            : code === "AUTHORIZATION_UNAVAILABLE"
              ? notices.loadAuthorizationUnavailable
              : notices.loadFailed,
        );
      } else if (response.status === 404) {
        setLoadError(notices.loadNotAvailable);
      } else {
        setLoadError(notices.loadFailed);
      }
      setPhase("error");
      return false;
    }
    adopt((await response.json()) as QuestionnaireState, true);
    setPhase("ready");
    return true;
  }, [adopt, endpoint]);

  useEffect(() => {
    reload().catch(() => {
      setLoadError(notices.loadFailed);
      setPhase("error");
    });
  }, [reload, notices.loadFailed]);

  const buildPending = useCallback((): Pending | null => {
    const keys: string[] = [];
    const changes: Pending["body"]["changes"] = [];
    const localErrors: Record<string, string> = {};
    for (const key of dirty.current) {
      if (!validKeys.current.has(key)) {
        dirty.current.delete(key);
        continue;
      }
      const result = wireValue(types.current[key] ?? "short_text", draftsRef.current[key]);
      if ("error" in result) {
        localErrors[key] = result.error;
        continue;
      }
      const [question, instance] = splitKey(key);
      keys.push(key);
      changes.push({
        question,
        instance: instance ?? null,
        value: result.value,
      });
    }
    setErrors((previous) => {
      const next = { ...previous };
      for (const key of dirty.current) delete next[key];
      return { ...next, ...localErrors };
    });
    for (const key of Object.keys(localErrors)) dirty.current.delete(key);
    const add = structural.current.splice(0);
    const remove = removals.current.splice(0);
    if (!changes.length && !add.length && !remove.length) return null;
    return {
      keys,
      body: {
        base_revision: revision.current,
        idempotency_key: crypto.randomUUID(),
        entry: currentRef.current,
        changes,
        add_instances: add,
        remove_instances: remove,
      },
    };
  }, []);

  const send = useCallback(
    async (keepalive: boolean): Promise<boolean> => {
      for (let attempt = 0; ; attempt += 1) {
        const work = pending.current;
        if (!work) return true;
        setStatus(attempt ? "retrying" : "saving");
        let response: Response | null = null;
        try {
          response = await fetch(`${endpoint}/answers`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "x-claro-csrf": "1" },
            body: JSON.stringify(work.body),
            keepalive,
          });
        } catch {
          response = null;
        }
        if (response && response.ok) {
          const data = (await response.json()) as {
            state: QuestionnaireState;
            invalidated: { question: string }[];
          };
          pending.current = null;
          for (const key of work.keys) dirty.current.delete(key);
          adopt(data.state, false);
          if (data.invalidated.length) {
            setNotice(notices.invalidatedBranch);
          } else {
            setNotice(null);
          }
          setStatus("saved");
          return true;
        }
        const retryable = !response || [502, 503, 504].includes(response.status);
        if (retryable && attempt < RETRY_DELAYS_MS.length) {
          await sleep(RETRY_DELAYS_MS[attempt]);
          continue;
        }
        if (!response || retryable) {
          for (const key of work.keys) dirty.current.add(key);
          structural.current.unshift(...work.body.add_instances);
          removals.current.unshift(...work.body.remove_instances);
          pending.current = null;
          setStatus("failed");
          return false;
        }
        const error = ((await response.json().catch(() => ({}))) as { error?: ApiError }).error ?? {};
        if (response.status === 409 && error.code === "REVISION_CONFLICT") {
          for (const key of work.keys) dirty.current.add(key);
          structural.current.unshift(...work.body.add_instances);
          removals.current.unshift(...work.body.remove_instances);
          pending.current = null;
          await reload();
          setNotice(notices.conflictMerge);
          pending.current = buildPending();
          if (!pending.current) return true;
          continue;
        }
        pending.current = null;
        for (const key of work.keys) dirty.current.add(key);
        structural.current.unshift(...work.body.add_instances);
        removals.current.unshift(...work.body.remove_instances);
        const staleKeys = (error.field_errors ?? [])
          .filter((item) => item.code === "UNKNOWN_QUESTION" || item.code === "NOT_ANSWERABLE")
          .map((item) => {
            const index = Number(/^changes\[(\d+)\]$/.exec(item.field)?.[1] ?? -1);
            const change = work.body.changes[index];
            return change ? fieldKey(change.question, change.instance ?? null) : null;
          })
          .filter((key): key is string => key !== null);
        if (response.status === 422 && staleKeys.length && attempt < 3) {
          const local = readLocalDraft(matterId);
          for (const key of staleKeys) {
            dirty.current.delete(key);
            validKeys.current.delete(key);
            if (local) delete local.drafts[key];
          }
          if (local) writeLocalDraft(matterId, { ...local, drafts: local.drafts });
          pending.current = buildPending();
          if (!pending.current) {
            setStatus("saved");
            return true;
          }
          continue;
        }
        if (response.status === 422 && error.field_errors) {
          const next: Record<string, string> = {};
          for (const item of error.field_errors) {
            const index = Number(/^changes\[(\d+)\]$/.exec(item.field)?.[1] ?? -1);
            const change = work.body.changes[index];
            if (change) next[fieldKey(change.question, change.instance ?? null)] = item.code;
          }
          setErrors((previous) => ({ ...previous, ...next }));
          const fieldCodes = error.field_errors.map((item) => item.code);
          const configMismatch = fieldCodes.some((code) => code === "UNKNOWN_QUESTION" || code === "NOT_ANSWERABLE");
          const badRequest = error.code === "INVALID_REQUEST";
          if (badRequest) {
            for (const key of work.keys) dirty.current.add(key);
            try {
              sessionStorage.removeItem(localDraftKey(matterId));
            } catch {
              /* ignore */
            }
          }
          if (error.code === "INVALID_ANSWER" && !configMismatch) {
            const local = readLocalDraft(matterId);
            if (local) {
              for (const key of work.keys) delete local.drafts[key];
              writeLocalDraft(matterId, { ...local, drafts: local.drafts });
            }
            setNotice(notices.validationReject);
            setStatus("saved");
          } else {
            setNotice(
              configMismatch || badRequest
                ? "This answer could not be saved on the server. Reload the page and try again."
                : "Some answers could not be saved. Please check the highlighted fields.",
            );
            setStatus("failed");
          }
          return false;
        }
        if (response.status === 401) {
          setNotice(notices.signedOut);
        } else {
          // Documents may have been generated in another tab; the fresh case status shows them.
          if (response.status === 403) {
            setDocumentsLocked(null);
            router.refresh();
          }
          setNotice(notices.saveFailed);
        }
        setStatus("failed");
        return false;
      }
    },
    [adopt, buildPending, endpoint, reload, router],
  );

  const flush = useCallback(
    async (keepalive = false): Promise<boolean> => {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
      while (inflight.current) {
        await inflight.current;
      }
      if (lockedRef.current) return true;
      markUnsavedVisibleDirty();
      if (!pending.current) {
        pending.current = buildPending();
      }
      if (!pending.current) {
        markUnsavedVisibleDirty();
        pending.current = buildPending();
      }
      if (!pending.current) {
        setStatus((previous) => (previous === "failed" ? (dirty.current.size ? "idle" : "saved") : previous));
        return true;
      }
      const run = send(keepalive);
      inflight.current = run;
      try {
        return await run;
      } finally {
        inflight.current = null;
      }
    },
    [buildPending, markUnsavedVisibleDirty, send],
  );

  const schedule = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void flush();
    }, DEBOUNCE_MS);
  }, [flush]);

  const persistLocal = useCallback(() => {
    if (lockedRef.current) return;
    writeLocalDraft(matterId, {
      revision: revision.current,
      questionnaireVersion: state?.questionnaire.version,
      current: currentRef.current,
      subStep: subStepRef.current,
      drafts: { ...draftsRef.current },
    });
  }, [matterId, state?.questionnaire.version]);

  useEffect(() => {
    if (phase !== "ready" || !pendingRestore.current) return;
    pendingRestore.current = false;
    void flush();
  }, [phase, state?.revision, flush]);

  useEffect(() => {
    const snapshot = () => {
      persistLocal();
      void flush(true);
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (phaseRef.current !== "ready" || pausedRef.current || doneRef.current) {
        return;
      }
      snapshot();
      event.preventDefault();
      event.returnValue = "";
    };
    const hidden = () => {
      if (document.visibilityState === "hidden") snapshot();
    };
    window.addEventListener("beforeunload", warn);
    window.addEventListener("pagehide", snapshot);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pagehide", snapshot);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [flush, persistLocal]);

  function reveal(keys: string[]) {
    setRevealed((previous) => {
      if (keys.every((key) => previous.has(key))) return previous;
      return new Set([...previous, ...keys]);
    });
  }

  function edit(key: string, value: unknown) {
    reveal([key]);
    dirty.current.add(key);
    setDrafts((previous) => ({ ...previous, [key]: value }));
    draftsRef.current = { ...draftsRef.current, [key]: value };
    setErrors((previous) => {
      if (!(key in previous)) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
    setStatus("idle");
    persistLocal();
    schedule();
  }

  async function start() {
    setBusy(true);
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "x-claro-csrf": "1" } });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: { code?: string } };
        if (body.error?.code === "QUESTIONNAIRE_NOT_AVAILABLE") {
          setCanStart(false);
          setPhase("not_started");
          return;
        }
        setLoadError(notices.startFailed);
        setPhase("error");
        return;
      }
      await reload();
    } finally {
      setBusy(false);
    }
  }

  const visible = useMemo(() => state?.entries ?? [], [state]);
  const entry = visible.find((item) => item.id === current) ?? null;
  const index = entry ? visible.indexOf(entry) : -1;
  const numbers = useMemo(() => {
    const map: Record<string, { number: number; label: Localized }> = {};
    for (const item of visible) {
      if (item.kind === "group") {
        for (const instance of item.instances) map[instance.id] = { number: instance.number, label: item.label };
      }
    }
    return map;
  }, [visible]);
  const flatSteps = useMemo(() => flattenAnswerSteps(visible), [visible]);
  const shownQuestions = useMemo(
    () => (entry?.kind === "step" ? questionsToShow(entry, subStep) : []),
    [entry, subStep],
  );
  const shownFieldKeys = useMemo(() => {
    if (!entry) return new Set<string>();
    if (entry.kind === "group") return new Set([`group|${entry.group}`]);
    return new Set(shownQuestions.map((question) => fieldKey(question.key, entry.instance_id)));
  }, [entry, shownQuestions]);
  const flatIndex = useMemo(() => {
    if (!entry) return -1;
    if (entry.kind === "group") return flatSteps.findIndex((item) => item.entryId === entry.id);
    const question = shownQuestions[0];
    if (!question) return flatSteps.findIndex((item) => item.entryId === entry.id);
    return flatSteps.findIndex(
      (item) => item.entryId === entry.id && item.questionKey === question.key,
    );
  }, [entry, flatSteps, shownQuestions]);
  const isLastStep = flatIndex >= 0 && flatIndex === flatSteps.length - 1;
  const problems =
    entry && state
      ? blocking(entry, drafts, errors).filter((problem) => shownFieldKeys.has(problem.key))
      : [];
  const hardProblems = problems.filter((problem) => errors[problem.key] !== "UNKNOWN_QUESTION");
  const shownProblems = problems.filter((problem) => revealed.has(problem.key) || problem.key in errors);

  function ownerTitle(item: StepEntry): string | null {
    const owner = item.instance_id ? numbers[item.instance_id] : null;
    return owner ? `${pick(owner.label)} ${owner.number}` : null;
  }

  function entryTitle(item: Entry) {
    if (item.kind === "group") return pick(item.label);
    return ownerTitle(item) ?? pick(item.title);
  }

  /** Heading above the fields. Each question prints its own label, so repeating one here would name the wrong question. */
  function screenHeading(item: Entry): string | null {
    if (item.kind === "group") return pick(item.label);
    return shownQuestions.some((question) => question.type !== "info") ? ownerTitle(item) : entryTitle(item);
  }

  async function go(target: string | null, subStepOverride?: number) {
    if (!target) return;
    await flush();
    setFinished(false);
    currentRef.current = target;
    setCurrent(target);
    if (subStepOverride !== undefined) {
      moveToSubStep(subStepOverride);
    }
    persistLocal();
  }

  async function back() {
    if (!entry) return;
    if (entry.kind === "step" && subStep > 0) {
      moveToSubStep(subStep - 1);
      persistLocal();
      return;
    }
    if (index <= 0) return;
    const previous = visible[index - 1];
    if (!previous) return;
    const lastSub = screenCount(previous) - 1;
    pendingSubStep.current = lastSub;
    await go(previous.id, lastSub);
  }

  function submitOnEnter(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    const target = event.target as HTMLElement;
    if (target.tagName !== "INPUT" && target.tagName !== "SELECT") return;
    if (busy || done) return;
    event.preventDefault();
    void next();
  }

  async function next() {
    if (!entry) return;
    if (hardProblems.length > 0) {
      reveal(hardProblems.map((problem) => problem.key));
      setNotice(notices.completeHighlighted);
      focusField(hardProblems[0].key);
      return;
    }
    setBusy(true);
    try {
      markUnsavedVisibleDirty();
      setErrors((previous) => {
        if (!Object.values(previous).some((code) => code === "UNKNOWN_QUESTION")) return previous;
        const nextErrors = { ...previous };
        for (const [key, code] of Object.entries(nextErrors)) {
          if (code === "UNKNOWN_QUESTION") delete nextErrors[key];
        }
        return nextErrors;
      });

      const screens = screenCount(entry);
      const alreadySaved =
        entry.kind === "step" &&
        shownQuestions.length > 0 &&
        shownQuestions.every((question) => {
          const key = fieldKey(question.key, entry.instance_id);
          return question.type === "info" || sameAsSaved(question, draftsRef.current[key] ?? draftFrom(question));
        });

      const flushOk = await flush();
      if (!flushOk) {
        if (alreadySaved) {
          setNotice(null);
        } else if (entry.kind === "step" && subStep < screens - 1) {
          moveToSubStep(subStep + 1);
          persistLocal();
          setNotice("Moved to the next question. If a field shows an error, fix it and use Continue again.");
          return;
        } else {
          setNotice((previous) => previous ?? "Your answer must be saved before you continue.");
          return;
        }
      }

      if (entry.kind === "step") {
        if (subStep < screens - 1) {
          moveToSubStep(subStep + 1);
          persistLocal();
          return;
        }
        const remaining = blocking(entry, draftsRef.current, errors);
        if (remaining.length > 0) {
          const first = remaining[0];
          const jump = screenIndexOf(entry, first.key);
          if (jump >= 0) moveToSubStep(jump);
          reveal(remaining.map((problem) => problem.key));
          setNotice(notices.completeHighlighted);
          focusField(first.key);
          return;
        }
      }

      const response = await fetch(`${endpoint}/continue`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-claro-csrf": "1" },
        body: JSON.stringify({ revision: revision.current, entry: entry.id }),
      });
      if (response.ok) {
        const data = (await response.json()) as { next_entry: string | null; complete: boolean };
        setNotice(null);
        if (data.next_entry) {
          currentRef.current = data.next_entry;
          setCurrent(data.next_entry);
          moveToSubStep(0);
          writeLocalDraft(matterId, {
            revision: revision.current,
            questionnaireVersion: state?.questionnaire.version,
            current: data.next_entry,
            subStep: 0,
            drafts: { ...draftsRef.current },
          });
        }
        await reload();
        if (!data.next_entry) {
          setFinished(true);
        }
        return;
      }
      const error = ((await response.json().catch(() => ({}))) as { error?: ApiError }).error ?? {};
      if (response.status === 422 && error.field_errors?.length) {
        const nextErrors: Record<string, string> = {};
        for (const item of error.field_errors) {
          nextErrors[item.instance_id === undefined ? `group|${item.field}` : fieldKey(item.field, item.instance_id ?? null)] = item.code;
        }
        setErrors((previous) => ({ ...previous, ...nextErrors }));
        setNotice(notices.completeHighlighted);
        const first = error.field_errors[0];
        const focusKey = first.instance_id === undefined ? `group|${first.field}` : fieldKey(first.field, first.instance_id ?? null);
        if (entry.kind === "step") {
          const jump = screenIndexOf(entry, focusKey);
          if (jump >= 0) moveToSubStep(jump);
        }
        focusField(focusKey);
      } else if (response.status === 409 || response.status === 404) {
        await reload();
        setNotice(notices.revisionUpdated);
      } else {
        setNotice(notices.continueFailed);
      }
    } finally {
      setBusy(false);
    }
  }

  async function addItem(group: GroupEntry) {
    refCounter.current += 1;
    structural.current.push({ ref: `item${refCounter.current}`, group: group.group, parent_instance_id: group.parent_instance_id });
    await flush();
  }

  async function removeItem(instanceId: string) {
    if (!window.confirm(notices.confirmRemoveGroup)) return;
    removals.current.push(instanceId);
    await flush();
  }

  async function openDocuments() {
    if (hardProblems.length > 0) {
      reveal(hardProblems.map((problem) => problem.key));
      setNotice(notices.completeHighlighted);
      focusField(hardProblems[0].key);
      return;
    }
    setBusy(true);
    try {
      if (await flush()) setFinished(true);
    } finally {
      setBusy(false);
    }
  }

  async function saveAndExit() {
    setBusy(true);
    try {
      const saved = await flush();
      if (!saved && !window.confirm(notices.confirmLeaveUnsaved)) {
        return;
      }
      if (!saved) {
        dirty.current.clear();
        pending.current = null;
      }
      const shown = visible.find((item) => item.id === currentRef.current);
      setPaused({
        section: "",
        step: !shown ? "the start" : (shownQuestions[0] && pick(shownQuestions[0].label)) || entryTitle(shown),
      });
    } finally {
      setBusy(false);
    }
  }

  if (phase === "loading") {
    return <p className="timeline-meta">Loading the questionnaire…</p>;
  }
  if (phase === "error") {
    return (
      <div className="callout">
        <strong>Questionnaire unavailable</strong>
        <p>{loadError}</p>
      </div>
    );
  }
  if (phase === "not_started") {
    return (
      <section className="panel">
        <div className="panel-header">
          <h2>Questionnaire</h2>
        </div>
        <div className="panel-body">
          {canStart ? (
            <>
              <p className="timeline-meta">Start the questionnaire for this case. Answers save as you type, and you can leave and come back.</p>
              <div className="qn-actions">
                <button type="button" className="btn btn--primary" onClick={start} disabled={busy}>
                  Start questionnaire
                </button>
              </div>
            </>
          ) : (
            <>
              <p role="status">
                This questionnaire is not activated for this case yet. An administrator opens the case under Admin, Cases, and chooses Activate questionnaire.
              </p>
              <div className="qn-actions">
                <button type="button" className="btn btn--primary" disabled>
                  Start questionnaire
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    );
  }
  if (!state) return null;

  const resume = state.entries.find((item) => item.id === state.resume_entry) ?? null;

  const statusText =
    status === "idle" ? (dirty.current.size ? ui.save.idleUnsaved : "") : ui.save[status];

  return (
    <div className="qn">
      <div className="qn-overview">
        <div className="qn-overview-row">
          <strong className="qn-overview-percent">{ui.progressPercent(state.progress.percent)}</strong>
          <span className={`qn-status qn-status--${status}`} aria-live="polite">
            {statusText}
          </span>
          {status === "failed" ? (
            <button type="button" className="btn btn--quiet" onClick={() => void flush()}>
              {ui.save.retryNow}
            </button>
          ) : null}
        </div>
        <div className="qn-progress" aria-label={`${state.progress.percent}% of required answers`}>
          <div className="qn-progress-bar" style={{ width: `${state.progress.percent}%` }} />
        </div>
        <p className="qn-overview-meta">
          {ui.progressRequired(state.progress.required_answered, state.progress.required_total, state.questionnaire.version)}
        </p>
      </div>
      {welcome && resume && !done ? (
        <div className="callout" role="status">
          <strong>{ui.welcomeBack}</strong>
          <p>
            {ui.continueWhere} {entryTitle(resume)}.
          </p>
          <button type="button" className="btn btn--quiet" onClick={() => setWelcome(false)}>
            {ui.dismiss}
          </button>
        </div>
      ) : null}
      {notice ? (
        <div className="callout qn-notice" role="status">
          <p>{notice}</p>
        </div>
      ) : null}
      <div className="qn-single">
        <section className="panel qn-main">
          {paused ? (
            <>
              <div className="panel-header">
                <h2>Saved. You can leave now.</h2>
              </div>
              <div className="panel-body">
                <p className="timeline-meta">
                  Your place is {paused.step}. Come back from your case page and you will return there.
                </p>
                <div className="qn-actions qn-actions--inline">
                  <button type="button" className="btn btn--primary" onClick={() => router.push(exitHref)}>
                    Back to this case
                  </button>
                  <button type="button" className="btn" onClick={() => router.push(`/${locale}`)}>
                    Home
                  </button>
                  <button type="button" className="btn btn--quiet" onClick={() => setPaused(null)}>
                    Stay here
                  </button>
                </div>
              </div>
            </>
          ) : done ? (
            <>
              <div className="panel-header">
                <h2>
                  {locked
                    ? lang === "es" ? "Sus documentos" : "Your documents"
                    : state.progress.complete ? ui.questionnaireComplete : ui.answersNeeded}
                </h2>
              </div>
              <div className="panel-body">
                {locked || state.progress.complete ? (
                  <>
                    <p className="timeline-meta">
                      {locked
                        ? lang === "es"
                          ? "Sus respuestas están bloqueadas porque se generaron los formularios judiciales."
                          : "Your answers are locked because the court forms were generated from them."
                        : documentsEnabled
                          ? lang === "es"
                            ? "Todas sus respuestas obligatorias están guardadas. Revíselas y luego genere sus formularios judiciales."
                            : "All your required answers are saved. Review them, then generate your court forms."
                          : lang === "es"
                            ? "Todas sus respuestas obligatorias están guardadas."
                            : "All your required answers are saved."}
                    </p>
                    {documentsEnabled ? (
                      <CaseDocuments
                        matterId={matterId}
                        locale={locale}
                        status={matterStatus}
                        showIntro={false}
                        onLockChange={setDocumentsLocked}
                      />
                    ) : null}
                    <div className="qn-actions qn-actions--inline">
                      <button type="button" className="btn btn--tab" onClick={() => router.push(exitHref)}>
                        {lang === "es" ? "Volver a este caso" : "Back to this case"}
                      </button>
                      {locked ? null : (
                        <button
                          type="button"
                          className="btn btn--tab"
                          disabled={visible.length === 0}
                          onClick={() => void go(visible[0]?.id ?? null, 0)}
                        >
                          {lang === "es" ? "Revisar respuestas" : "Review answers"}
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="qn-actions qn-actions--inline">
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => void go(state.first_incomplete ?? visible[0]?.id ?? null, 0)}
                    >
                      {lang === "es" ? "Ir a las preguntas pendientes" : "Go to the unanswered questions"}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : entry ? (
            <>
              {(() => {
                const heading = screenHeading(entry);
                const introText = entry.section_intro ? pick(entry.section_intro) : "";
                const showIntro = introText.length > 0;
                const sectionTitle = pick(entry.section_title);
                return (
                  <div className="panel-header qn-header">
                    <div className="qn-header-text">
                      <div className="qn-header-meta">
                        {sectionTitle ? <span className="qn-section">{sectionTitle}</span> : null}
                        <span className="qn-step">{ui.stepOf(flatIndex + 1, flatSteps.length)}</span>
                      </div>
                      {heading ? <h2>{heading}</h2> : null}
                      {showIntro ? <p className="qn-intro">{introText}</p> : null}
                    </div>
                  </div>
                );
              })()}
              <div className="panel-body" onKeyDown={submitOnEnter}>
                {shownProblems.length > 1 ? (
                  <div className="qn-summary" id="qn-step-summary" role="alert">
                    <p className="qn-summary-title">Please complete the following:</p>
                    <ul>
                      {shownProblems.map((problem) => (
                        <li key={problem.key}>
                          <button
                            type="button"
                            className="qn-summary-jump"
                            onClick={() => focusField(problem.key)}
                          >
                            {problemSummary(entry, problem, pick, lang)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {entry.kind === "group" ? (
                  <GroupEditor
                    group={entry}
                    pick={pick}
                    error={message(errors[`group|${entry.group}`])}
                    onAdd={() => void addItem(entry)}
                    onRemove={(id) => void removeItem(id)}
                  />
                ) : entry.kind === "step" ? (
                  <div className="qn-fields">
                    {shownQuestions.map((question) => {
                      const key = fieldKey(question.key, entry.instance_id);
                      const problem = shownProblems.find((item) => item.key === key);
                      return (
                        <Field
                          key={key}
                          id={key}
                          question={question}
                          pick={pick}
                          ui={ui}
                          notices={notices}
                          value={drafts[key] ?? draftFrom(question)}
                          error={message(errors[key] ?? problem?.code)}
                          onChange={(value) => edit(key, value)}
                        />
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <div className="panel-body">
              <p className="timeline-meta" role="alert">
                This step could not be shown.{" "}
                <button
                  type="button"
                  className="btn btn--quiet"
                  onClick={() => {
                    const target = state.resume_entry ?? state.first_incomplete ?? visible[0]?.id ?? null;
                    void go(target);
                  }}
                >
                  Continue questionnaire
                </button>
              </p>
            </div>
          )}
          {paused || done ? null : (
          <div className="qn-actions">
            <button type="button" className="btn" onClick={() => void back()} disabled={busy || (index <= 0 && (entry?.kind !== "step" || subStep <= 0))}>
              {notices.actions.back}
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={busy || status === "saving" || !entry}
              aria-describedby={shownProblems.length > 1 ? "qn-step-summary" : undefined}
              onClick={() => void next()}
            >
              {isLastStep ? notices.actions.finish : notices.actions.continue}
              {isLastStep ? null : <span aria-hidden="true" className="qn-continue-arrow">→</span>}
            </button>
            {documentsEnabled && state.progress.complete && !isLastStep ? (
              <button type="button" className="btn btn--tab" onClick={() => void openDocuments()} disabled={busy}>
                {lang === "es" ? "Ir a los PDF" : "Go to PDFs"}
              </button>
            ) : null}
            <button type="button" className="btn btn--quiet qn-save-later" onClick={() => void saveAndExit()} disabled={busy}>
              {notices.actions.saveLater}
            </button>
          </div>
          )}
        </section>
      </div>
    </div>
  );
}

function GroupEditor({
  group,
  pick,
  error,
  onAdd,
  onRemove,
}: {
  group: GroupEntry;
  pick: (text: Localized | null | undefined) => string;
  error: string | null;
  onAdd: () => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className={`qn-field${error ? " qn-field--invalid" : ""}`} data-field={`group|${group.group}`} tabIndex={-1}>
      <p className="timeline-meta">
        Add each {pick(group.label).toLowerCase()} here, up to {group.max_items}. Continue to answer the questions for each one.
      </p>
      {group.instances.length === 0 ? <p className="timeline-meta">None added yet.</p> : null}
      <ul className="qn-items">
        {group.instances.map((instance) => (
          <li key={instance.id}>
            {pick(group.label)} {instance.number}
            <button type="button" className="btn btn--quiet" onClick={() => onRemove(instance.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="btn" onClick={onAdd} disabled={!group.can_add}>
        Add {pick(group.label).toLowerCase()}
      </button>
      {error ? <p className="qn-error">{error}</p> : null}
    </div>
  );
}

function Field({
  id,
  question,
  pick,
  ui,
  notices,
  value,
  error,
  onChange,
}: {
  id: string;
  question: Question;
  pick: (text: Localized | null | undefined) => string;
  ui: ReturnType<typeof import("@/i18n/questionnaireUi").questionnaireUi>;
  notices: ReturnType<typeof import("@/i18n/questionnaireNotices").questionnaireNotices>;
  value: unknown;
  error: string | null;
  onChange: (value: unknown) => void;
}) {
  const label = pick(question.label);
  const help = clientFacingHelp(question.help, pick);
  const describedBy = [help ? `${id}-help` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  const common = { id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined };

  if (question.type === "info") {
    return <p className="qn-info">{label}</p>;
  }

  let control: ReactNode;
  const text = typeof value === "string" ? value : "";
  const parts = (value ?? {}) as Record<string, string>;
  switch (question.type) {
    case "long_text":
      control = <textarea {...common} className="qn-input" rows={4} value={text} onChange={(event) => onChange(event.target.value)} />;
      break;
    case "email":
    case "phone":
    case "date":
    case "short_text":
      control = (
        <input
          {...common}
          className="qn-input"
          type={question.type === "email" ? "email" : question.type === "phone" ? "tel" : question.type === "date" ? "date" : "text"}
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
      );
      break;
    case "integer":
      control = <input {...common} className="qn-input" inputMode="numeric" value={text} onChange={(event) => onChange(event.target.value)} />;
      break;
    case "decimal":
      control = <input {...common} className="qn-input" inputMode="decimal" value={text} onChange={(event) => onChange(event.target.value)} />;
      break;
    case "calculator_result":
      control = <input {...common} className="qn-input" inputMode="decimal" value={text} onChange={(event) => onChange(event.target.value)} />;
      break;
    case "sensitive_id": {
      const isSet = (question.answer as { is_set?: boolean } | null)?.is_set;
      control = (
        <input
          {...common}
          className="qn-input"
          type="password"
          autoComplete="off"
          placeholder={isSet ? notices.sensitivePlaceholder : ""}
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
      );
      break;
    }
    case "person_name":
    case "address": {
      const partKeys = question.type === "person_name" ? NAME_PART_KEYS : ADDRESS_PART_KEYS;
      const partLabels = question.type === "person_name" ? ui.nameParts : ui.addressParts;
      control = (
        <div className="qn-parts">
          {partKeys.map((part) => (
            <label key={part} className="qn-part">
              <span>{partLabels[part as keyof typeof partLabels]}</span>
              <input
                className="qn-input"
                aria-invalid={error ? true : undefined}
                value={parts[part] ?? ""}
                onChange={(event) => onChange({ ...parts, [part]: event.target.value })}
              />
            </label>
          ))}
        </div>
      );
      break;
    }
    case "money_period":
      control = (
        <div className="qn-parts">
          <label className="qn-part">
            <span>Amount ($)</span>
            <input className="qn-input" inputMode="decimal" value={parts.amount ?? ""} onChange={(event) => onChange({ ...parts, amount: event.target.value })} />
          </label>
          <label className="qn-part">
            <span>How often</span>
            <select className="qn-input" value={parts.period ?? ""} onChange={(event) => onChange({ ...parts, period: event.target.value })}>
              <option value="">Choose…</option>
              {PERIOD_KEYS.map((period) => (
                <option key={period} value={period}>
                  {ui.periods[period]}
                </option>
              ))}
            </select>
          </label>
        </div>
      );
      break;
    case "yes_no":
    case "single_choice":
      control = (
        <div
          className={`qn-choices${question.type === "yes_no" ? " qn-choices--inline" : ""}`}
          role="radiogroup"
          aria-labelledby={`${id}-label`}
        >
          {question.options.map((option) => (
            <label key={option.value} className={`qn-choice${text === option.value ? " qn-choice--selected" : ""}`}>
              <input type="radio" name={id} checked={text === option.value} onChange={() => onChange(option.value)} />
              <span className="qn-choice-text">{pick(option.label)}</span>
            </label>
          ))}
          {text && !question.options.some((option) => option.value === text) ? (
            <span className="qn-choice qn-choice--gone">Previous choice no longer available</span>
          ) : null}
        </div>
      );
      break;
    case "multi_choice": {
      const chosen = Array.isArray(value) ? (value as string[]) : [];
      control = (
        <div className="qn-choices" role="group" aria-labelledby={`${id}-label`}>
          {question.options.map((option) => (
            <label key={option.value} className={`qn-choice${chosen.includes(option.value) ? " qn-choice--selected" : ""}`}>
              <input
                type="checkbox"
                checked={chosen.includes(option.value)}
                onChange={(event) =>
                  onChange(event.target.checked ? [...chosen, option.value] : chosen.filter((item) => item !== option.value))
                }
              />
              <span className="qn-choice-text">{pick(option.label)}</span>
            </label>
          ))}
        </div>
      );
      break;
    }
    case "lookup_choice":
      control = (
        <select {...common} className="qn-input" value={text} onChange={(event) => onChange(event.target.value)}>
          <option value="">Choose…</option>
          {question.options.map((option) => (
            <option key={option.value} value={option.value}>
              {pick(option.label)}
            </option>
          ))}
        </select>
      );
      break;
    default:
      control = <p className="qn-error">This answer type is not supported yet.</p>;
  }

  const calculatorUrl =
    question.type === "calculator_result" && typeof question.validation?.calculator_url === "string"
      ? question.validation.calculator_url
      : null;
  const [calculatorOpened, setCalculatorOpened] = useState(false);

  useEffect(() => {
    if (!calculatorUrl) return;
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      const input = document.getElementById(id);
      if (input instanceof HTMLElement) input.focus();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [calculatorUrl, id]);

  const grouped = ["person_name", "address", "money_period", "yes_no", "single_choice", "multi_choice"].includes(question.type);
  return (
    <div className={`qn-field${error ? " qn-field--invalid" : ""}`} data-field={id} tabIndex={-1}>
      {grouped ? (
        <p className="qn-label" id={`${id}-label`}>
          {label}
          {question.required ? null : <span className="qn-optional">{ui.optional}</span>}
        </p>
      ) : (
        <label className="qn-label" id={`${id}-label`} htmlFor={id}>
          {label}
          {question.required ? null : <span className="qn-optional">{ui.optional}</span>}
        </label>
      )}
      {help ? (
        <p className="qn-help" id={`${id}-help`}>
          {help}
        </p>
      ) : null}
      {calculatorUrl ? (
        <div className={`qn-calculator-callout${calculatorOpened ? " qn-calculator-callout--opened" : ""}`}>
          <p className="qn-calculator-callout-title">{ui.calculator.title}</p>
          <p className="qn-calculator-callout-text">{ui.calculator.body}</p>
          <a
            className="qn-calculator-callout-link"
            href={calculatorUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setCalculatorOpened(true)}
          >
            {ui.calculator.open}
          </a>
          {calculatorOpened ? (
            <p className="qn-calculator-return-hint" role="status">
              {ui.calculator.returnHint}
            </p>
          ) : null}
        </div>
      ) : null}
      {control}
      {error ? (
        <p className="qn-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
