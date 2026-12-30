"""Central transactional email configuration (SES + app URLs)."""

from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache


@dataclass(frozen=True)
class EmailConfig:
    enabled: bool
    region: str
    from_address: str
    reply_to: str | None
    configuration_set: str | None
    app_public_url: str
    support_url: str
    privacy_url: str
    logo_url: str | None
    template_dir: str


def _truthy(name: str, default: str = "0") -> bool:
    return (os.environ.get(name) or default).strip().lower() in {"1", "true", "yes", "on"}


@lru_cache
def load_email_config() -> EmailConfig:
    app_base = (os.environ.get("APP_PUBLIC_URL") or os.environ.get("NEXT_PUBLIC_APP_URL") or "http://localhost:3000").strip()
    app_base = app_base.rstrip("/")
    locale = (os.environ.get("EMAIL_DEFAULT_LOCALE") or "en").strip().lower()
    if locale not in {"en", "es"}:
        locale = "en"
    support = (os.environ.get("EMAIL_SUPPORT_URL") or f"{app_base}/{locale}/support/request").strip()
    privacy = (os.environ.get("EMAIL_PRIVACY_URL") or f"{app_base}/{locale}/privacy").strip()
    from_addr = (os.environ.get("SES_FROM") or os.environ.get("COMMERCE_LAUNCH_EMAIL_FROM") or "").strip()
    region = (os.environ.get("AWS_REGION") or os.environ.get("AWS_DEFAULT_REGION") or "").strip()
    here = os.path.dirname(os.path.abspath(__file__))
    template_dir = (os.environ.get("EMAIL_TEMPLATE_DIR") or os.path.join(here, "..", "templates", "emails")).strip()
    return EmailConfig(
        enabled=_truthy("EMAIL_ENABLED"),
        region=region,
        from_address=from_addr,
        reply_to=(os.environ.get("SES_REPLY_TO") or "").strip() or None,
        configuration_set=(os.environ.get("SES_CONFIGURATION_SET") or "").strip() or None,
        app_public_url=app_base,
        support_url=support,
        privacy_url=privacy,
        logo_url=(os.environ.get("EMAIL_LOGO_URL") or "").strip() or None,
        template_dir=os.path.abspath(template_dir),
    )