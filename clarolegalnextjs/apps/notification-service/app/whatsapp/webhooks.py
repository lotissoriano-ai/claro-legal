"""Meta WhatsApp Cloud API webhook (verify + delivery/status + opt-in replies)."""

from __future__ import annotations

import logging
import os

from fastapi import Request
from fastapi.responses import JSONResponse, PlainTextResponse

from app.whatsapp import access_client

logger = logging.getLogger("clarolegal.notification.whatsapp")


def _verify_token() -> str:
    return (os.environ.get("WHATSAPP_WEBHOOK_VERIFY_TOKEN") or "").strip()


def _iter_inbound_messages(body: dict):
    entry = body.get("entry")
    if not isinstance(entry, list):
        return
    for ent in entry:
        if not isinstance(ent, dict):
            continue
        changes = ent.get("changes")
        if not isinstance(changes, list):
            continue
        for change in changes:
            if not isinstance(change, dict):
                continue
            value = change.get("value")
            if not isinstance(value, dict):
                continue
            messages = value.get("messages")
            if not isinstance(messages, list):
                continue
            for msg in messages:
                if isinstance(msg, dict):
                    yield msg


def _handle_inbound_message(msg: dict) -> None:
    from_phone = str(msg.get("from") or "")
    msg_type = str(msg.get("type") or "").strip().lower()
    button_payload = None
    text_body = None
    if msg_type == "button":
        button = msg.get("button")
        if isinstance(button, dict):
            button_payload = str(button.get("payload") or "")
            text_body = str(button.get("text") or "")
    elif msg_type == "text":
        text = msg.get("text")
        if isinstance(text, dict):
            text_body = str(text.get("body") or "")
    elif msg_type == "interactive":
        interactive = msg.get("interactive")
        if isinstance(interactive, dict):
            br = interactive.get("button_reply") or interactive.get("list_reply")
            if isinstance(br, dict):
                button_payload = str(br.get("id") or "")
                text_body = str(br.get("title") or "")
                msg_type = "button"
    if not from_phone:
        return
    result = access_client.forward_consent_event(
        from_phone=from_phone,
        message_type=msg_type or "unknown",
        button_payload=button_payload,
        text_body=text_body,
    )
    if result:
        logger.info(
            "whatsapp consent forward from=%s type=%s action=%s",
            from_phone,
            msg_type,
            result.get("action") or result.get("reason"),
        )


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
        handled = 0
        for msg in _iter_inbound_messages(body):
            _handle_inbound_message(msg)
            handled += 1
        if handled:
            logger.info("whatsapp webhook inbound_messages=%s", handled)
        else:
            entry = body.get("entry")
            if isinstance(entry, list) and entry:
                logger.info("whatsapp webhook entry_count=%s (no user messages)", len(entry))
            else:
                logger.info("whatsapp webhook payload keys=%s", list(body.keys()))
    return {"status": "ok"}