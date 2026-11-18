"""Process boot helpers until the FastAPI app and job runner are wired."""

from __future__ import annotations

import json
import os
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def serve(service: str, port: int | None = None) -> None:
    listen_port = port if port is not None else int(os.environ.get("PORT", "8000"))

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self) -> None:  # noqa: N802
            path = self.path.split("?", 1)[0]
            if path not in {"/health", "/healthz", "/"}:
                self.send_response(404)
                self.end_headers()
                return
            body = json.dumps(
                {"service": service, "status": "ok", "implemented": False}
            ).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, fmt: str, *args: object) -> None:
            print(f"{service} {self.address_string()} {fmt % args}")

    server = ThreadingHTTPServer(("0.0.0.0", listen_port), Handler)
    print(f"{service} listening on :{listen_port}")
    server.serve_forever()


def idle(name: str) -> None:
    print(f"{name} idle; job handlers are not implemented yet")
    while True:
        time.sleep(3600)
