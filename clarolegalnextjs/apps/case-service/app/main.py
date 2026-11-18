"""HTTP entrypoint for case-service.

Matters, questionnaire rules, answers, progress, case_data, firm isolation,
callbacks, and admin analytics are served from this process.
"""

from __future__ import annotations

from app.runtime import serve


def main() -> None:
    """Start the API. Domain routes are not wired yet."""
    serve("case-service")


if __name__ == "__main__":
    main()
