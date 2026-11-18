"""Worker that finds reminder-eligible matters and analytics rollups.

Delivery stays in notification-service. This process only decides eligibility.
"""

from app.runtime import idle


def main() -> None:
    idle("case-service worker")


if __name__ == "__main__":
    main()
