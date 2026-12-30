"""Live WhatsApp smoke test (Meta token + optional template send).

Run inside notification-service container:
  python -m app.whatsapp.smoke_test
  python -m app.whatsapp.smoke_test --send hello_world
  python -m app.whatsapp.smoke_test --send questionnaire_reminder_incomplete --locale en
  python -m app.whatsapp.smoke_test --send whatsapp_opt_in_request --locale en
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request

from app.whatsapp.config import load_whatsapp_config
from app.whatsapp.send import send_template_whatsapp


def verify_meta_token() -> tuple[bool, str]:
    config = load_whatsapp_config()
    if not config.phone_number_id or not config.access_token:
        return False, "missing WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN"
    url = (
        f"https://graph.facebook.com/{config.graph_version}/{config.phone_number_id}"
        "?fields=display_phone_number,verified_name"
    )
    request = urllib.request.Request(
        url,
        headers={"Authorization": f"Bearer {config.access_token}"},
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            body = json.loads(response.read() or b"{}")
            display = body.get("display_phone_number") or "?"
            name = body.get("verified_name") or "?"
            return True, f"phone={display} name={name}"
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:280]
        return False, f"http_{exc.code} {detail}"


def main() -> int:
    parser = argparse.ArgumentParser(description="WhatsApp Meta smoke test")
    parser.add_argument(
        "--send",
        choices=("hello_world", "questionnaire_reminder_incomplete", "whatsapp_opt_in_request"),
        help="Send one template after token check",
    )
    parser.add_argument("--locale", default="en", help="en or es (for questionnaire template)")
    parser.add_argument("--to", default="", help="E.164 digits; uses WHATSAPP_DEV_OVERRIDE_TO if set")
    parser.add_argument("--client-name", default="", help="merge.client_name (empty → Hello, / Hola, only)")
    args = parser.parse_args()

    config = load_whatsapp_config()
    print(f"WHATSAPP_ENABLED={int(config.enabled)} phone_number_id={config.phone_number_id}")
    ok, detail = verify_meta_token()
    print(f"meta_token: {'OK' if ok else 'FAIL'} {detail}")
    if not ok:
        return 1
    if not args.send:
        print("token ok (skip send; pass --send hello_world to deliver a message)")
        return 0
    to_phone = (args.to or "0000000000").strip()
    key = f"smoke:{args.send}:{args.locale}"
    try:
        result = send_template_whatsapp(
            template_id=args.send,
            to_phone=to_phone,
            locale=args.locale,
            merge={"client_name": args.client_name},
            idempotency_key=key,
        )
    except Exception as exc:  # noqa: BLE001 — CLI surfaces any send failure
        print(f"send: FAIL {exc}")
        return 1
    print("send:", json.dumps(result, indent=2))
    if result.get("status") in {"sent", "logged", "duplicate"}:
        return 0
    return 1


if __name__ == "__main__":
    raise SystemExit(main())