"use client";

import { useState } from "react";
import { CustomerApprovalPanel } from "@/components/admin/CustomerApprovalPanel";
import { OpenDraftButton } from "@/components/admin/OpenDraftButton";
import type {
  Localized,
  QuestionnaireVersionDetail,
  RuleValue,
  ViewerQuestion,
} from "@/lib/adminTypes";
import {
  adminCopyForRoute,
  adminQuestionnaireCopy,
  adminRouteLanguage,
  adminStatusLabel,
  questionnaireAdminLanguageOf,
  questionnaireAdminMissingLanguage,
  questionnaireAdminTextOf,
  questionnaireAnswerTypeLabel,
  questionnaireReadableKey,
  questionnaireRequiredSummary,
  questionnaireVisibilitySummary,
  type QuestionnaireAdminLanguage,
} from "@/modules/m4-locale";

const answerTypeLabel = questionnaireAnswerTypeLabel;
const languageOf = questionnaireAdminLanguageOf;
const missingLanguage = questionnaireAdminMissingLanguage;
const readableKey = questionnaireReadableKey;
const requiredSummary = questionnaireRequiredSummary;
const textOf = questionnaireAdminTextOf;
const visibilitySummary = questionnaireVisibilitySummary;
type Language = QuestionnaireAdminLanguage;

const MISSING = "—";

/** Both locales side by side, for the advanced inspector only. */
export function LocalizedLine({ value, locale }: { value: Localized | undefined; locale?: string }) {
  const ins = locale ? adminCopyForRoute(locale).viewer.inspector : null;
  if (!value) {
    return (
      <span className="timeline-meta">
        {ins?.noLocalizedText ?? adminCopyForRoute("en").viewer.inspector.noLocalizedText}
      </span>
    );
  }
  if (ins) {
    return <span>{ins.localizedMissing(value.en?.trim() ? value.en : MISSING, value.es?.trim() ? value.es : MISSING)}</span>;
  }
  return (
    <span>
      <span>EN: {value.en ?? MISSING}</span>
      {" · "}
      <span>ES: {value.es ?? MISSING}</span>
    </span>
  );
}

export function RuleBlock({ label, value, locale }: { label: string; value: RuleValue | undefined; locale: string }) {
  const vq = adminQuestionnaireCopy(adminRouteLanguage(locale)).viewerQuestion;
  if (value === null || value === undefined) {
    return (
      <div className="timeline-meta">
        {label}: {vq.ruleNone}
      </div>
    );
  }
  return (
    <details>
      <summary>{label}</summary>
      <pre className="qv-pre">{JSON.stringify(value, null, 2)}</pre>
    </details>
  );
}

function sourceText(question: ViewerQuestion, locale: string): string {
  const vq = adminQuestionnaireCopy(adminRouteLanguage(locale)).viewerQuestion;
  const source = question.option_source;
  if (source.kind === "lookup") {
    return vq.sourceLookup(source.binding ?? "", source.dataset ?? "", source.dataset_version ?? 0, source.item_count);
  }
  if (source.kind === "pack") return vq.sourcePack(source.item_count);
  return vq.sourceNone;
}

function QuestionRow({
  question,
  language,
  locale,
  open,
  onToggle,
}: {
  question: ViewerQuestion;
  language: Language;
  locale: string;
  open: boolean;
  onToggle: () => void;
}) {
  const vq = adminQuestionnaireCopy(language).viewerQuestion;
  const label = textOf(question.label, language, readableKey(question.key));
  return (
    <div className={`qa-question${open ? " qa-question--open" : ""}`}>
      <button type="button" className="qa-question-button" aria-expanded={open} onClick={onToggle}>
        <span className="qa-question-text">{label}</span>
        <span className="qa-question-meta">
          {answerTypeLabel(question.type, language)} · {requiredSummary(question.required, language)} ·{" "}
          {visibilitySummary(question.visibility, language)}
        </span>
      </button>
      {open ? (
        <div className="qa-detail">
          {missingLanguage(question.label, language) ? (
            <p className="qa-note">
              {vq.wordingMissing(language === "en" ? vq.languageEnglish : vq.languageSpanish)}
            </p>
          ) : null}
          {question.help ? <p>{textOf(question.help, language)}</p> : null}
          {question.options.length > 0 ? (
            <ul className="qa-choices">
              {question.options.map((option) => (
                <li key={option.value}>{textOf(option.label, language, option.value)}</li>
              ))}
            </ul>
          ) : null}
          <details className="qa-technical">
            <summary>{vq.technicalDetails}</summary>
            <p>
              Key <code>{question.key}</code> · type <code>{question.type}</code>
            </p>
            <p className="qa-note">{sourceText(question, locale)}</p>
            {question.options.length > 0 ? (
              <ul className="qa-choices">
                {question.options.map((option) => (
                  <li key={option.value}>
                    <code>{option.value}</code>
                    {option.visibility !== null && option.visibility !== undefined ? (
                      <RuleBlock label={vq.optionVisibilityRule} value={option.visibility} locale={locale} />
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
            <RuleBlock label={vq.requiredRule} value={question.required} locale={locale} />
            <RuleBlock label={vq.visibilityRule} value={question.visibility} locale={locale} />
            <RuleBlock label={vq.validationRule} value={question.validation} locale={locale} />
          </details>
        </div>
      ) : null}
    </div>
  );
}

function PreviewList({
  questions,
  language,
  previewNote,
}: {
  questions: ViewerQuestion[];
  language: Language;
  previewNote: string;
}) {
  return (
    <div className="qa-preview">
      <p className="qa-note">{previewNote}</p>
      {questions.map((question) => {
        const required = requiredSummary(question.required, language) === adminQuestionnaireCopy(language).rules.required;
        return (
          <div key={question.key} className="qa-preview-question">
            <p className="qn-label">
              {textOf(question.label, language, readableKey(question.key))}
              {required ? <span className="qn-required"> *</span> : null}
            </p>
            {question.help ? <p className="qn-help">{textOf(question.help, language)}</p> : null}
            {question.options.length > 0 ? (
              <ul className="qa-choices">
                {question.options.map((option) => (
                  <li key={option.value}>{textOf(option.label, language, option.value)}</li>
                ))}
              </ul>
            ) : question.type !== "info" ? (
              <div className="qa-fake-input">{answerTypeLabel(question.type, language)}</div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function QuestionnaireViewer({
  detail,
  locale,
  copyOnly = false,
}: {
  detail: QuestionnaireVersionDetail;
  locale: string;
  copyOnly?: boolean;
}) {
  const { questionnaire, version, integrity, approval, translations, counts } = detail;
  const flow = detail.sections.flatMap((section) => section.steps.flatMap((step) => step.questions));
  const language: Language = languageOf(locale);
  const portal = adminCopyForRoute(locale);
  const v = portal.viewer;
  const ins = v.inspector;
  const deps = adminQuestionnaireCopy(language).inspectorDeps;
  const [preview, setPreview] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  const published = version.status === "published";
  const current = flow[Math.min(cursor, Math.max(flow.length - 1, 0))];

  return (
    <div className="qa">
      <header className="qa-header">
        <div className="qa-header-main">
          <h2 className="qa-title">{textOf(questionnaire.title, language, questionnaire.code)}</h2>
          <div className="qa-meta">
            <span className="qa-chip">{v.versionChip(version.number)}</span>
            <span className="qa-chip">{adminStatusLabel(version.status, adminRouteLanguage(locale))}</span>
            <span className={`qa-chip${approval.state === "approved" ? "" : " qa-chip--warn"}`}>
              {approval.state === "synthetic"
                ? portal.draft.chipSynthetic
                : approval.state === "approved"
                  ? v.approvedForCustomers
                  : v.notApprovedForCustomers}
            </span>
          </div>
          <p className="qa-note">
            {published ? (copyOnly ? v.readIntroPublishedCopy : v.readIntroPublished) : v.readIntroOther}
          </p>
        </div>
        <div className="qa-actions">
          <button type="button" className="btn" disabled={flow.length === 0} onClick={() => setPreview((value) => !value)}>
            {preview ? v.closePreview : v.preview}
          </button>
          {published ? <OpenDraftButton code={questionnaire.code} locale={locale} compact copyOnly={copyOnly} /> : null}
        </div>
      </header>

      <section className="panel qa-main">
        <div className="panel-header">
          <h2>{v.flowTitle}</h2>
        </div>
        <div className="panel-body">
          {flow.length === 0 ? <p className="qa-note">{v.emptyVersion}</p> : null}
          {preview && current ? (
            <>
              <PreviewList questions={[current]} language={language} previewNote={v.previewNote} />
              <div className="qv-actions">
                <button type="button" className="btn" disabled={cursor <= 0} onClick={() => setCursor((value) => Math.max(0, value - 1))}>{v.back}</button>
                <button type="button" className="btn" disabled={cursor >= flow.length - 1} onClick={() => setCursor((value) => Math.min(flow.length - 1, value + 1))}>{v.continue}</button>
              </div>
            </>
          ) : (
            flow.map((question, index) => (
              <QuestionRow
                key={question.key}
                question={{ ...question, position: index + 1 }}
                language={language}
                locale={locale}
                open={openQuestion === question.key}
                onToggle={() => setOpenQuestion((value) => (value === question.key ? null : question.key))}
              />
            ))
          )}
        </div>
      </section>

      <CustomerApprovalPanel
        locale={locale}
        versionId={detail.version_id}
        synthetic={questionnaire.synthetic}
        published={published}
        approvals={approval.approvals}
      />

      <details className="qa-advanced" open={!integrity.matches}>
        <summary>{integrity.matches ? ins.advancedSummaryOk : ins.advancedSummaryBad}</summary>
        <div className="qa-advanced-body">
          <p className={integrity.matches ? "qa-note" : "qv-warning"}>
            {integrity.matches ? ins.checksumOk : ins.checksumBad}
          </p>
          <p className="qa-note">
            {ins.checksumLine(integrity.stored_checksum ?? "—", integrity.recomputed_checksum)}
          </p>
          <p className="qa-note">
            {ins.countsLine(counts.sections, counts.steps, counts.questions, counts.options, counts.dependencies)}
          </p>
          <p className="qa-note">{approval.message}</p>
          <p className="qa-note">{ins.groupingNote}</p>
          {detail.sections.map((section) => (
            <p key={section.key} className="qa-note">
              {textOf(section.title, language, readableKey(section.key))}:{" "}
              {section.steps.map((step) => `${textOf(step.title, language, readableKey(step.key))} (${step.questions.length})`).join(", ")}
            </p>
          ))}
          {translations.complete ? (
            <p className="qa-note">{ins.translationsComplete}</p>
          ) : (
            <ul>
              {translations.gaps.map((gap) => (
                <li key={gap.where}>{ins.translationGap(gap.where, gap.missing.join(", "))}</li>
              ))}
            </ul>
          )}
          {Object.keys(detail.lookups).length === 0 ? (
            <p className="qa-note">{ins.noLookups}</p>
          ) : (
            Object.entries(detail.lookups).map(([binding, lookup]) => (
              <div key={binding}>
                <strong>{binding}</strong>{" "}
                <span className="qa-note">
                  {ins.lookupMeta(lookup.dataset, lookup.dataset_version, lookup.status ?? "—", lookup.items.length)}
                </span>
                <ul className="qa-choices">
                  {lookup.items.map((item) => (
                    <li key={item.value}>
                      <code>{item.value}</code> — {textOf(item.label, language, item.value)}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
          {detail.repeat_groups.length > 0 ? (
            <ul>
              {detail.repeat_groups.map((group) => (
                <li key={group.key}>
                  {textOf(group.label, language, readableKey(group.key))} · {ins.repeatRange(group.min_items, group.max_items)}
                  <span className="qa-note">{ins.repeatKey(group.key, group.parent ?? undefined)}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {detail.dependencies.length === 0 ? (
            <p className="qa-note">{ins.noDependencies}</p>
          ) : (
            <ul>
              {detail.dependencies.map((dependency, index) => (
                <li key={`${dependency.kind}-${index}`}>
                  {deps.dependencyLine(
                    dependency.kind,
                    dependency.source.type,
                    dependency.source.key,
                    dependency.target.type,
                    dependency.target.key,
                    dependency.target.question,
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </details>
    </div>
  );
}
