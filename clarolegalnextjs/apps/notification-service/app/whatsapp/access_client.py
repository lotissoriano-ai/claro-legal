"""Forward Meta inbound WhatsApp events to Access API consent store."""

from __future__ import annotations

import json
import logging
import os
import urllib.error
import urllib.request

logger = logging.getLogger("clarolegal.notification.whatsapp")


def _access_base() -> str | None:
    url = (os.environ.get("ACCESS_API_URL") or "").strip()
    return url.rstrip("/") if url else None


def _internal_secret() -> str | None:
    secret = (os.environ.get("CLARO_INTERNAL_SECRET") or os.environ.get("COMMERCE_INTERNAL_SECRET") or "").strip()
    return secret or None


def forward_consent_event(
    *,
    from_phone: str,
    message_type: str,
    button_payload: str | None = None,
    text_body: str | None = None,
) -> dict | None:
    base = _access_base()
    secret = _internal_secret()
    if not base or not secret:
        logger.warning("ACCESS_API_URL or CLARO_INTERNAL_SECRET missing; consent webhook not forwarded")
        return None
    payload = json.dumps(
        {
            "from_phone": from_phone,
            "message_type": message_type,
            "button_payload": button_payload,
            "text_body": text_body,
        }
    ).encode("utf-8")
    request = urllib.request.Request(
        f"{base}/api/v1/internal/whatsapp/consent-events",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "X-Claro-Internal-Secret": secret,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            return json.loads(response.read() or b"{}")
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:300]
        logger.warning("access consent ingest failed status=%s body=%s", exc.code, detail)
    except urllib.error.URLError:
        logger.exception("access consent ingest transport failure")
    return None