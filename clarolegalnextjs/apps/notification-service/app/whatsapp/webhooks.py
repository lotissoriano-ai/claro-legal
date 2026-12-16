"""Meta WhatsApp Cloud API webhook (verify + delivery/status events)."""

from __future__ import annotations

import logging
import os

from fastapi import Request
from fastapi.responses import JSONResponse, PlainTextResponse

logger = logging.getLogger("clarolegal.notification.whatsapp")


def _verify_token() -> str:
    return (os.environ.get("WHATSAPP_WEBHOOK_VERIFY_TOKEN") or "").strip()


async def meta_verify(request: Request):
    mode = request.query_params.get("hub.mode")
    token = request.query_params.get("hub.verify_token")
    challenge = request.query_params.get("hub.challenge")
    expected = _verify_token()
    if mode == "subscribe" and expected and token == expected and challenge:
        logger.info("whatsapp webhook verified via Meta challenge")
        return PlainTextResponse(content=str(challenge))
    logger.warning("whatsapp webhook verify rejected mode=%s", mode)
    return JSONResponse(status_code=403, content={"error": "forbidden"})


async def meta_events(request: Request):
    try:
        body = await request.json()
    except Exception:
        body = None
    if isinstance(body, dict):
        entry = body.get("entry")
        if isinstance(entry, list) and entry:
            logger.info("whatsapp webhook entry_count=%s", len(entry))
        else:
            logger.info("whatsapp webhook payload keys=%s", list(body.keys()))
    return {"status": "ok"}