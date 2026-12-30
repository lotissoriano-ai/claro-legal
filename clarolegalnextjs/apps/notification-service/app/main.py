"""HTTP entrypoint for notification-service."""

from __future__ import annotations

import os

import uvicorn

from app.api_app import app


def main() -> None:
    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")


if __name__ == "__main__":
    main()