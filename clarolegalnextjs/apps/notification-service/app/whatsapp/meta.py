from __future__ import annotations

import json
import logging
import urllib.error
import urllib.request

from app.whatsapp.config import WhatsAppConfig

logger = logging.getLogger("clarolegal.notification.whatsapp")


class WhatsAppSendError(ValueError):
    pass


def send_template_message(
    *,
    config: WhatsAppConfig,
    to_digits: str,
    template_name: str,
    language_code: str,
    body_parameters: list[str],
) -> dict:
    if not config.phone_number_id or not config.access_token:
        raise WhatsAppSendError("credentials")
    url = f"https://graph.facebook.com/{config.graph_version}/{config.phone_number_id}/messages"
    components: list[dict] = []
    if body_parameters:
        components.append(
            {
                "type": "body",
                "parameters": [{"type": "text", "text": text[:1024]} for text in body_parameters],
            }
        )
    payload = {
        "messaging_product": "whatsapp",
        "to": to_digits,
        "type": "template",
        "template": {
            "name": template_name,
            "language": {"code": language_code},
            **({"components": components} if components else {}),
        },
    }
    data = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=data,
        headers={
            "Authorization": f"Bearer {config.access_token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.loads(response.read() or b"{}")
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:500]
        logger.warning("meta whatsapp send failed status=%s body=%s", exc.code, detail)
        raise WhatsAppSendError(f"meta_{exc.code}") from exc
    except urllib.error.URLError as exc:
        logger.exception("meta whatsapp transport failure")
        raise WhatsAppSendError("transport") from exc