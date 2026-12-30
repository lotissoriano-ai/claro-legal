from __future__ import annotations

import logging

from app.email.config import EmailConfig

logger = logging.getLogger("clarolegal.notification.ses")

_SENT: set[str] = set()


def ses_client(config: EmailConfig):
    import boto3

    access_key = __import__("os").environ.get("SES_AWS_ACCESS_KEY_ID") or __import__("os").environ.get("AWS_ACCESS_KEY_ID")
    secret_key = __import__("os").environ.get("SES_AWS_SECRET_ACCESS_KEY") or __import__("os").environ.get("AWS_SECRET_ACCESS_KEY")
    session_token = __import__("os").environ.get("AWS_SESSION_TOKEN")
    if access_key and secret_key:
        return boto3.client(
            "ses",
            region_name=config.region,
            aws_access_key_id=access_key,
            aws_secret_access_key=secret_key,
            **({"aws_session_token": session_token} if session_token else {}),
        )
    return boto3.client("ses", region_name=config.region)


def send_html_email(
    *,
    config: EmailConfig,
    to_email: str,
    subject: str,
    html: str,
    idempotency_key: str | None,
) -> str:
    if idempotency_key and idempotency_key in _SENT:
        return "duplicate"
    if not config.enabled:
        logger.info("email logged idempotency=%s to=%s subject=%s", idempotency_key, to_email, subject)
        if idempotency_key:
            _SENT.add(idempotency_key)
        return "logged"
    if not config.from_address or not config.region:
        logger.warning("email queued (SES not configured)")
        return "queued"
    destination = {"ToAddresses": [to_email]}
    message = {
        "Subject": {"Data": subject, "Charset": "UTF-8"},
        "Body": {"Html": {"Data": html, "Charset": "UTF-8"}},
    }
    kwargs = {"Source": config.from_address, "Destination": destination, "Message": message}
    if config.reply_to:
        kwargs["ReplyToAddresses"] = [config.reply_to]
    if config.configuration_set:
        kwargs["ConfigurationSetName"] = config.configuration_set
    try:
        client = ses_client(config)
        client.send_email(**kwargs)
        if idempotency_key:
            _SENT.add(idempotency_key)
        return "sent"
    except Exception:
        logger.exception("ses send failed")
        return "failed"