"""HTTP entrypoint for notification-service.

Consent, send requests, and WhatsApp delivery webhooks are served from this process.
SES and WhatsApp calls run on the worker.
"""

from __future__ import annotations

from app.runtime import serve


def main() -> None:
    """Start the API. Domain routes are not wired yet."""
    serve("notification-service")


if __name__ == "__main__":
    main()
