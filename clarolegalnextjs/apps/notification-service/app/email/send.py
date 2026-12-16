from __future__ import annotations

import os

from app.email.config import load_email_config
from app.email.render import render_template_html, subject_for
from app.email.ses import send_html_email
from app.email.templates import get_template


class SendEmailError(ValueError):
    pass


def send_template_email(
    *,
    template_id: str,
    to_email: str,
    locale: str,
    merge: dict[str, str],
    idempotency_key: str | None = None,
) -> dict:
    spec = get_template(template_id)
    if spec is None:
        raise SendEmailError("template")
    email = (to_email or "").strip().lower()
    if not email or "@" not in email:
        raise SendEmailError("to_email")
    loc = (locale or "en").strip().lower()
    if loc not in spec.subjects:
        loc = "en"
    if not (merge.get("action_url") or merge.get("action_url_path")):
        raise SendEmailError("merge")
    for key in ("client_name", "matter_label"):
        if not (merge.get(key) or "").strip():
            raise SendEmailError("merge")
    config = load_email_config()
    template_path = os.path.join(config.template_dir, spec.filename)
    if not os.path.isfile(template_path):
        raise SendEmailError("template_file")
    html = render_template_html(config=config, template_path=template_path, merge=merge, locale=loc)
    subject = subject_for(template_id, loc, spec.subjects)
    status = send_html_email(
        config=config,
        to_email=email,
        subject=subject,
        html=html,
        idempotency_key=idempotency_key,
    )
    return {
        "template_id": template_id,
        "to_email": email,
        "locale": loc,
        "status": status,
        "idempotency_key": idempotency_key,
    }