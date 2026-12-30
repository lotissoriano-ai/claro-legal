from __future__ import annotations

import os
import re

from app.email.config import EmailConfig
from app.whatsapp.greeting import sanitize_greeting_name

TAG = re.compile(r"\{\{([a-z_]+)\}\}")


def _read_template(path: str) -> str:
    with open(path, encoding="utf-8") as handle:
        return handle.read()


def render_template_html(
    *,
    config: EmailConfig,
    template_path: str,
    merge: dict[str, str],
    locale: str,
) -> str:
    raw = _read_template(template_path)
    action_url = merge.get("action_url") or ""
    if not action_url and merge.get("action_url_path"):
        action_url = f"{config.app_public_url.rstrip('/')}/{merge['action_url_path'].lstrip('/')}"
    greeting = sanitize_greeting_name(merge.get("display_name") or merge.get("client_name"))
    values = {
        "action_url": action_url,
        "client_name": greeting,
        "matter_label": merge.get("matter_label") or "Your matter",
        "support_url": merge.get("support_url") or config.support_url,
        "privacy_url": merge.get("privacy_url") or config.privacy_url,
        "logo_url": merge.get("logo_url") or config.logo_url or "",
        "recipient_email": merge.get("recipient_email") or "",
        "sign_in_url": merge.get("sign_in_url") or f"{config.app_public_url}/en/sign-in",
        "display_name": greeting,
        "portal_url": merge.get("portal_url") or action_url,
    }

    def repl(match: re.Match[str]) -> str:
        key = match.group(1)
        return values.get(key, "")

    return TAG.sub(repl, raw)


def subject_for(template_id: str, locale: str, subjects: dict[str, str]) -> str:
    loc = locale if locale in subjects else "en"
    return subjects.get(loc) or subjects["en"]