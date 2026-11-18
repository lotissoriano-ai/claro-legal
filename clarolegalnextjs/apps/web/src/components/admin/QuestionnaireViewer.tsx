"use client";

import { useState } from "react";
import { CustomerApprovalPanel } from "@/components/admin/CustomerApprovalPanel";
import { OpenDraftButton } from "@/components/admin/OpenDraftButton";
import {
  answerTypeLabel,
  languageOf,
  missingLanguage,
  readableKey,
  requiredSummary,
  textOf,
  visibilitySummary,
  type Language,
} from "@/components/admin/questionnaireText";
import type {
  Localized,
  QuestionnaireVersionDetail,
  RuleValue,
  ViewerQuestion,
} from "@/lib/admin";

/** Both locales side by side, for the advanced inspector only. */
export function LocalizedLine({ value }: { value: Localized | undefined }) {
  if (!value) return <span className="timeline-meta">No text</span>;
  return (
    <span>
      <span>EN: {value.en ?? "(missing)"}</span>
      {" · "}
      <span>ES: {value.es ?? "(missing)"}</span>
    </span>
  );
}

export function RuleBlock({ label, value }: { label: string; value: RuleValue | undefined }) {
  if (value === null || value === undefined) {
    return (
      <div className="timeline-meta">
        {label}: none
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

function sourceText(question: ViewerQuestion): string {
  const source = question.option_source;
  if (source.kind === "lookup") {
    return `Choices come from lookup "${source.binding}" (dataset ${source.dataset}, version ${source.dataset_version}), ${source.item_count} items.`;
  }
  if (source.kind === "pack") return `Choices are written in the questionnaire, ${source.item_count}.`;
  return "This question has no choices.";
}

function QuestionRow({
  question,
  language,
  open,
  onToggle,
}: {
  question: ViewerQuestion;
  language: Language;
  open: boolean;
  onToggle: () => void;
}) {
  const label = textOf(question.label, language, readableKey(question.key));
  return (
    <div className={`qa-question${open ? " qa-question--open" : ""}`}>
      <button type="button" className="qa-question-button" aria-expanded={open} onClick={onToggle}>
        <span className="qa-question-text">{label}</span>
        <span className="qa-question-meta">
          {answerTypeLabel(question.type)} · {requiredSummary(question.required)} · {visibilitySummary(question.visibility)}
        </span>
      </button>
      {open ? (
        <div className="qa-detail">
          {missingLanguage(question.label, language) ? (
            <p className="qa-note">The {language === "en" ? "English" : "Spanish"} wording is missing. The other language is shown.</p>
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
            <summary>Technical details</summary>
            <p>
              Key <code>{question.key}</code> · type <code>{question.type}</code>
            </p>
            <p className="qa-note">{sourceText(question)}</p>
            {question.options.length > 0 ? (
              <ul className="qa-choices">
                {question.options.map((option) => (
                  <li key={option.value}>
                    <code>{option.value}</code>
                    {option.visibility !== null && option.visibility !== undefined ? (
                      <RuleBlock label="Option visibility rule" value={option.visibility} />
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
            <RuleBlock label="Required rule" value={question.required} />
            <RuleBlock label="Visibility rule" value={question.visibility} />
            <RuleBlock label="Validation" value={question.validation} />
          </details>
        </div>
      ) : null}
    </div>
  );
}

function PreviewList({ questions, language }: { questions: ViewerQuestion[]; language: Language }) {
  return (
    <div className="qa-preview">
      <p className="qa-note">Preview of the wording a client would read. Nothing is saved.</p>
      {questions.map((question) => {
        const required = requiredSummary(question.required) === "Required";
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
              <div className="qa-fake-input">{answerTypeLabel(question.type)}</div>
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
  const [language, setLanguage] = useState<Language>(languageOf(locale));
  const [preview, setPreview] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  const published = version.status === "published";
  const current = flow[Math.min(cursor, Math.max(flow.length - 1, 0))];

  return (
    <div className="qa">
      <header className="qa-header">
        <div>
          <h2 className="qa-title">{textOf(questionnaire.title, language, questionnaire.code)}</h2>
          <div className="qa-meta">
            <span className="qa-chip">Version {version.number}</span>
            <span className="qa-chip">{version.status === "published" ? "Published" : version.status === "retired" ? "Retired" : "Draft"}</span>
            <span className={`qa-chip${approval.state === "approved" ? "" : " qa-chip--warn"}`}>
              {approval.state === "synthetic"
                ? "Synthetic test content"
                : approval.state === "approved"
                  ? "Approved for customers"
                  : "Not approved for customers"}
            </span>
          </div>
          <p className="qa-note">
            Question flow, in the saved order. A condition decides which questions apply. This version is read-only
            {published
              ? copyOnly
                ? "; open the draft to edit labels and help. Clients keep the version they already started."
                : "; create a draft to change it. Clients keep the version they already started."
              : "."}
          </p>
        </div>
        <div className="qa-actions">
          <div className="qa-lang" role="group" aria-label="Language">
            <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
            <button type="button" aria-pressed={language === "es"} onClick={() => setLanguage("es")}>ES</button>
          </div>
          <button type="button" className="btn" disabled={flow.length === 0} onClick={() => setPreview((value) => !value)}>
            {preview ? "Close preview" : "Preview"}
          </button>
          {published ? <OpenDraftButton code={questionnaire.code} locale={locale} compact copyOnly={copyOnly} /> : null}
        </div>
      </header>

      <section className="panel qa-main">
        <div className="panel-header">
          <h2>Question flow</h2>
        </div>
        <div className="panel-body">
          {flow.length === 0 ? <p className="qa-note">This version has no questions.</p> : null}
          {preview && current ? (
            <>
              <PreviewList questions={[current]} language={language} />
              <div className="qv-actions">
                <button type="button" className="btn" disabled={cursor <= 0} onClick={() => setCursor((value) => Math.max(0, value - 1))}>Back</button>
                <button type="button" className="btn" disabled={cursor >= flow.length - 1} onClick={() => setCursor((value) => Math.min(flow.length - 1, value + 1))}>Continue</button>
              </div>
            </>
          ) : (
            flow.map((question, index) => (
              <QuestionRow
                key={question.key}
                question={{ ...question, position: index + 1 }}
                language={language}
                open={openQuestion === question.key}
                onToggle={() => setOpenQuestion((value) => (value === question.key ? null : question.key))}
              />
            ))
          )}
        </div>
      </section>

      <CustomerApprovalPanel
        versionId={detail.version_id}
        synthetic={questionnaire.synthetic}
        published={published}
        approvals={approval.approvals}
      />

      <details className="qa-advanced" open={!integrity.matches}>
        <summary>{integrity.matches ? "Advanced configuration" : "Advanced configuration — checksum does not match"}</summary>
        <div className="qa-advanced-body">
          <p className={integrity.matches ? "qa-note" : "qv-warning"}>
            {integrity.matches
              ? "Checksum matches the published content."
              : "Checksum does not match the published content. Do not rely on this version until it is investigated."}
          </p>
          <p className="qa-note">Stored {integrity.stored_checksum ?? "none"} · recomputed {integrity.recomputed_checksum}</p>
          <p className="qa-note">
            Sections {counts.sections} · steps {counts.steps} · questions {counts.questions} · options {counts.options} · dependencies {counts.dependencies}
          </p>
          <p className="qa-note">{approval.message}</p>
          <p className="qa-note">
            Grouping is optional and is not shown to clients. It is kept for later and is not required to read or edit the question flow.
          </p>
          {detail.sections.map((section) => (
            <p key={section.key} className="qa-note">
              {textOf(section.title, language, readableKey(section.key))}:{" "}
              {section.steps.map((step) => `${textOf(step.title, language, readableKey(step.key))} (${step.questions.length})`).join(", ")}
            </p>
          ))}
          {translations.complete ? (
            <p className="qa-note">Every label has English and Spanish text.</p>
          ) : (
            <ul>
              {translations.gaps.map((gap) => (
                <li key={gap.where}>
                  {gap.where}: missing {gap.missing.join(", ")}
                </li>
              ))}
            </ul>
          )}
          {Object.keys(detail.lookups).length === 0 ? (
            <p className="qa-note">No lookups are used by this version.</p>
          ) : (
            Object.entries(detail.lookups).map(([binding, lookup]) => (
              <div key={binding}>
                <strong>{binding}</strong>{" "}
                <span className="qa-note">
                  dataset {lookup.dataset}, version {lookup.dataset_version}, status {lookup.status ?? "unknown"}, {lookup.items.length} items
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
                  {textOf(group.label, language, readableKey(group.key))} · {group.min_items}–{group.max_items} items
                  <span className="qa-note"> · key {group.key}{group.parent ? ` · inside ${group.parent}` : ""}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {detail.dependencies.length === 0 ? (
            <p className="qa-note">No dependencies recorded.</p>
          ) : (
            <ul>
              {detail.dependencies.map((dependency, index) => (
                <li key={`${dependency.kind}-${index}`}>
                  {dependency.kind}: {dependency.source.type} <code>{dependency.source.key}</code> → {dependency.target.type}{" "}
                  <code>{dependency.target.key}</code>
                  {dependency.target.question ? ` (question ${dependency.target.question})` : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
      </details>
    </div>
  );
}
