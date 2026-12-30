from __future__ import annotations

from dataclasses import dataclass

SUBJECTS = {
    "questionnaire_reminder_incomplete": {
        "en": "Reminder: finish your Claro Legal questionnaire",
        "es": "Recordatorio: complete su cuestionario de Claro Legal",
    },
}

TEMPLATE_FILES = {
    "questionnaire_reminder_incomplete": "questionnaire-reminder-incomplete.html",
}

REQUIRED_TAGS = {
    "questionnaire_reminder_incomplete": frozenset(
        {"action_url", "client_name", "matter_label", "support_url", "privacy_url"}
    ),
}


@dataclass(frozen=True)
class TemplateSpec:
    template_id: str
    filename: str
    subjects: dict[str, str]
    required_tags: frozenset[str]


def get_template(template_id: str) -> TemplateSpec | None:
    filename = TEMPLATE_FILES.get(template_id)
    if not filename:
        return None
    return TemplateSpec(
        template_id=template_id,
        filename=filename,
        subjects=dict(SUBJECTS[template_id]),
        required_tags=REQUIRED_TAGS[template_id],
    )