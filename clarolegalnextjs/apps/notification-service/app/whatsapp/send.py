from __future__ import annotations

import logging
import os

from app.whatsapp.config import load_whatsapp_config
from app.whatsapp.greeting import resolve_opt_in_greeting, resolve_questionnaire_greeting
from app.whatsapp.meta import WhatsAppSendError, send_template_message

logger = logging.getLogger("clarolegal.notification.whatsapp")

_SENT: set[str] = set()

META_TEMPLATE_IDS = frozenset(
    {"questionnaire_reminder_incomplete", "hello_world", "whatsapp_opt_in_request"}
)


def _dev_reminder_meta_template() -> str:
    override = (os.environ.get("WHATSAPP_DEV_REMINDER_META_TEMPLATE") or "").strip()
    if not override:
        return ""
    # Avoid accidentally sending hello_world once Meta approved template is configured.
    if override == "hello_world" and not _truthy("WHATSAPP_ALLOW_HELLO_WORLD_REMINDER_DEV"):
        logger.warning(
            "ignoring WHATSAPP_DEV_REMINDER_META_TEMPLATE=hello_world "
            "(set WHATSAPP_ALLOW_HELLO_WORLD_REMINDER_DEV=1 to force hello_world for reminders)"
        )
        return ""
    return override


def _truthy(name: str) -> bool:
    return (os.environ.get(name) or "").strip().lower() in {"1", "true", "yes", "on"}


def _reminder_language_code(locale: str) -> str:
    """Meta template languages: English → en, Spanish → es (see WhatsApp Manager)."""
    loc = (locale or "en").strip().lower().replace("_", "-")
    if loc.startswith("es"):
        return (os.environ.get("WHATSAPP_TEMPLATE_LANG_ES") or "es").strip()
    return (os.environ.get("WHATSAPP_TEMPLATE_LANG_EN") or "en").strip()


def _language_code(locale: str, *, template_id: str, meta_name: str) -> str:
    if template_id == "hello_world" or meta_name == "hello_world":
        return "en_US"
    if template_id in {"questionnaire_reminder_incomplete", "whatsapp_opt_in_request"}:
        return _reminder_language_code(locale)
    loc = (locale or "en").strip().lower()
    if loc.startswith("es"):
        return "es"
    return "en_US"


def _meta_template_name(
    template_id: str,
    config,
    *,
    has_greeting_name: bool = True,
) -> str:
    if template_id == "hello_world":
        return "hello_world"
    dev = _dev_reminder_meta_template()
    if template_id == "questionnaire_reminder_incomplete" and dev:
        return dev
    if template_id == "whatsapp_opt_in_request":
        if not has_greeting_name and config.template_whatsapp_opt_in_no_name:
            return config.template_whatsapp_opt_in_no_name
        return config.template_whatsapp_opt_in
    if template_id == "questionnaire_reminder_incomplete" and not has_greeting_name:
        no_name = config.template_questionnaire_reminder_no_name
        if no_name:
            return no_name
    return config.template_questionnaire_reminder


def _resolve_phone(to_phone: str | None, *, config) -> str | None:
    if config.dev_override_to:
        return config.dev_override_to
    if not to_phone:
        return None
    digits = "".join(ch for ch in to_phone if ch.isdigit())
    return digits if len(digits) >= 10 else None


def send_template_whatsapp(
    *,
    template_id: str,
    to_phone: str | None,
    locale: str,
    merge: dict[str, str],
    idempotency_key: str | None = None,
) -> dict:
    if template_id not in META_TEMPLATE_IDS:
        raise WhatsAppSendError("template")
    config = load_whatsapp_config()
    to_digits = _resolve_phone(to_phone, config=config)
    if not to_digits:
        raise WhatsAppSendError("to_phone")
    if idempotency_key and idempotency_key in _SENT:
        return {
            "template_id": template_id,
            "to_phone": to_digits,
            "locale": locale,
            "status": "duplicate",
            "idempotency_key": idempotency_key,
        }
    body_parameters: list[str]
    if template_id == "whatsapp_opt_in_request":
        has_greeting_name, greeting_param = resolve_opt_in_greeting(merge.get("client_name"))
        template_name = _meta_template_name(
            template_id, config, has_greeting_name=has_greeting_name
        )
        if not has_greeting_name and config.template_whatsapp_opt_in_no_name:
            body_parameters = []
        elif has_greeting_name:
            body_parameters = [greeting_param]
        else:
            body_parameters = [greeting_param]
    elif template_id == "hello_world":
        has_greeting_name, greeting_param = resolve_questionnaire_greeting(merge.get("client_name"))
        template_name = "hello_world"
        body_parameters = []
    else:
        has_greeting_name, greeting_param = resolve_questionnaire_greeting(merge.get("client_name"))
        template_name = _meta_template_name(template_id, config, has_greeting_name=has_greeting_name)
        if template_name == "hello_world":
            body_parameters = []
        elif template_id == "questionnaire_reminder_incomplete" and not has_greeting_name:
            body_parameters = (
                [] if config.template_questionnaire_reminder_no_name else [greeting_param]
            )
        else:
            body_parameters = [greeting_param]
    lang = _language_code(locale, template_id=template_id, meta_name=template_name)
    if _dev_reminder_meta_template():
        logger.info(
            "whatsapp dev reminder meta template=%s (unset WHATSAPP_DEV_REMINDER_META_TEMPLATE when approved)",
            template_name,
        )
    if not config.enabled:
        logger.info(
            "whatsapp logged idempotency=%s to=%s template=%s lang=%s param1=%s",
            idempotency_key,
            to_digits,
            template_name,
            lang,
            greeting_param,
        )
        if idempotency_key:
            _SENT.add(idempotency_key)
        return {
            "template_id": template_id,
            "meta_template_name": template_name,
            "to_phone": to_digits,
            "locale": lang,
            "status": "logged",
            "idempotency_key": idempotency_key,
        }
    meta_body = send_template_message(
        config=config,
        to_digits=to_digits,
        template_name=template_name,
        language_code=lang,
        body_parameters=body_parameters,
    )
    if idempotency_key:
        _SENT.add(idempotency_key)
    message_id = None
    messages = meta_body.get("messages")
    if isinstance(messages, list) and messages:
        message_id = messages[0].get("id")
    return {
        "template_id": template_id,
        "meta_template_name": template_name,
        "to_phone": to_digits,
        "locale": lang,
        "status": "sent",
        "meta_message_id": message_id,
        "idempotency_key": idempotency_key,
    }