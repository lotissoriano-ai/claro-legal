from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache


@dataclass(frozen=True)
class WhatsAppConfig:
    enabled: bool
    access_token: str
    phone_number_id: str
    graph_version: str
    template_questionnaire_reminder: str
    template_questionnaire_reminder_no_name: str | None
    template_whatsapp_opt_in: str
    template_whatsapp_opt_in_no_name: str | None
    dev_override_to: str | None


def _truthy(name: str, default: str = "0") -> bool:
    return (os.environ.get(name) or default).strip().lower() in {"1", "true", "yes", "on"}


def _digits_phone(value: str | None) -> str | None:
    if not value:
        return None
    digits = "".join(ch for ch in value.strip() if ch.isdigit())
    return digits if len(digits) >= 10 else None


@lru_cache
def load_whatsapp_config() -> WhatsAppConfig:
    return WhatsAppConfig(
        enabled=_truthy("WHATSAPP_ENABLED"),
        access_token=(os.environ.get("WHATSAPP_ACCESS_TOKEN") or "").strip(),
        phone_number_id=(os.environ.get("WHATSAPP_PHONE_NUMBER_ID") or "").strip(),
        graph_version=(os.environ.get("WHATSAPP_GRAPH_VERSION") or "v21.0").strip(),
        template_questionnaire_reminder=(
            os.environ.get("WHATSAPP_TEMPLATE_QUESTIONNAIRE_REMINDER") or "questionnaire_incomplete_reminder"
        ).strip(),
        template_questionnaire_reminder_no_name=(
            (os.environ.get("WHATSAPP_TEMPLATE_QUESTIONNAIRE_REMINDER_NO_NAME") or "").strip() or None
        ),
        template_whatsapp_opt_in=(
            os.environ.get("WHATSAPP_TEMPLATE_OPT_IN") or "claro_whatsapp_msg_opt_in"
        ).strip(),
        template_whatsapp_opt_in_no_name=(
            (os.environ.get("WHATSAPP_TEMPLATE_OPT_IN_NO_NAME") or "").strip() or None
        ),
        dev_override_to=_digits_phone(os.environ.get("WHATSAPP_DEV_OVERRIDE_TO")),
    )