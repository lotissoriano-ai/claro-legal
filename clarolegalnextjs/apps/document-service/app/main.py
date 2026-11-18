"""HTTP entrypoint for document-service.

Form selection, package generation, presigned downloads, and e-sign webhooks
are served from this process. PDF bytes are produced by the worker.
"""

from __future__ import annotations

from app.runtime import serve


def main() -> None:
    """Start the API. Domain routes are not wired yet."""
    serve("document-service")


if __name__ == "__main__":
    main()
