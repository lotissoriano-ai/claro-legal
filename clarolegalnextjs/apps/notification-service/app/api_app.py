from __future__ import annotations

import os
import uuid

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

from app.email.send import SendEmailError, send_template_email
from app.whatsapp.send import WhatsAppSendError, send_template_whatsapp
from app.whatsapp import webhooks as whatsapp_webhooks

app = FastAPI(title="Claro notification service", docs_url=None, redoc_url=None, openapi_url=None)


def _internal_allowed(request: Request) -> bool:
    secret = (os.environ.get("CLARO_INTERNAL_SECRET") or os.environ.get("COMMERCE_INTERNAL_SECRET") or "").strip()
    return bool(secret) and request.headers.get("x-claro-internal-secret") == secret


class SendBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    template_id: str = Field(min_length=3, max_length=80)
    to_email: str = Field(min_length=5, max_length=320)
    locale: str = Field(default="en", min_length=2, max_length=5)
    idempotency_key: str | None = Field(default=None, max_length=120)
    merge: dict[str, str] = Field(default_factory=dict)


class SendWhatsAppBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    template_id: str = Field(min_length=3, max_length=80)
    to_phone: str = Field(min_length=8, max_length=20)
    locale: str = Field(default="en", min_length=2, max_length=5)
    idempotency_key: str | None = Field(default=None, max_length=120)
    merge: dict[str, str] = Field(default_factory=dict)


@app.get("/health")
@app.get("/healthz")
def health() -> dict:
    return {"service": "notification-service", "status": "ok", "implemented": True}


@app.post("/api/v1/internal/send")
def internal_send(request: Request, body: SendBody):
    request_id = request.headers.get("x-request-id") or str(uuid.uuid4())
    if not _internal_allowed(request):
        return JSONResponse(
            status_code=401,
            content={"error": {"code": "NOT_AUTHORIZED", "message": "Not authorized.", "request_id": request_id}},
        )
    try:
        result = send_template_email(
            template_id=body.template_id,
            to_email=body.to_email,
            locale=body.locale,
            merge=body.merge,
            idempotency_key=body.idempotency_key,
        )
        return result
    except SendEmailError:
        return JSONResponse(
            status_code=422,
            content={"error": {"code": "INVALID_REQUEST", "message": "Send request invalid.", "request_id": request_id}},
        )


@app.post("/api/v1/internal/send-whatsapp")
def internal_send_whatsapp(request: Request, body: SendWhatsAppBody):
    request_id = request.headers.get("x-request-id") or str(uuid.uuid4())
    if not _internal_allowed(request):
        return JSONResponse(
            status_code=401,
            content={"error": {"code": "NOT_AUTHORIZED", "message": "Not authorized.", "request_id": request_id}},
        )
    try:
        return send_template_whatsapp(
            template_id=body.template_id,
            to_phone=body.to_phone,
            locale=body.locale,
            merge=body.merge,
            idempotency_key=body.idempotency_key,
        )
    except WhatsAppSendError:
        return JSONResponse(
            status_code=422,
            content={"error": {"code": "INVALID_REQUEST", "message": "WhatsApp send invalid.", "request_id": request_id}},
        )


@app.get("/api/v1/webhooks/whatsapp")
@app.get("/api/webhooks/whatsapp")
async def whatsapp_webhook_verify(request: Request):
    return await whatsapp_webhooks.meta_verify(request)


@app.post("/api/v1/webhooks/whatsapp")
@app.post("/api/webhooks/whatsapp")
async def whatsapp_webhook_events(request: Request):
    return await whatsapp_webhooks.meta_events(request)