"""WhatsApp template greeting (body {{1}}) — never Client/Cliente or email."""

from __future__ import annotations

import re

_EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")

_PLACEHOLDER_NAMES = frozenset(
    {
        "client",
        "cliente",
        "customer",
        "user",
        "usuario",
        "guest",
        "unknown",
        "nombre",
        "name",
        "test client",
    }
)

# Meta template first line must be ``Hola{{1}},`` / ``Hello{{1}},`` (no space before {{1}}).
# Empty name → param is one space → rendered ``Hola ,`` / ``Hello ,``.
# Real name → param is ``" " + name`` → ``Hola Sandip,`` / ``Hello Sandip,``.
# Do not use sample value ``Client`` for {{1}} in WhatsApp Manager.
_EMPTY_NAME_BODY_PARAM = " "


def sanitize_greeting_name(raw: str | None) -> str:
    text = (raw or "").strip()[:200]
    if not text or _EMAIL.match(text):
        return ""
    normalized = text.lower().rstrip(".,:;")
    if normalized in _PLACEHOLDER_NAMES:
        return ""
    return text


def resolve_questionnaire_greeting(raw: str | None) -> tuple[bool, str]:
    """(has_real_name, meta_body_param_1)."""
    name = sanitize_greeting_name(raw)
    if name:
        return True, f" {name}"
    return False, _EMPTY_NAME_BODY_PARAM


def resolve_opt_in_greeting(raw: str | None) -> tuple[bool, str]:
    """Opt-in {{1}}: real name when available; otherwise one space (never email)."""
    name = sanitize_greeting_name(raw)
    if name:
        return True, name
    return False, _EMPTY_NAME_BODY_PARAM