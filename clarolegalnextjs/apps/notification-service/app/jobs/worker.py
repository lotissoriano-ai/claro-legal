"""Worker for SES, WhatsApp, and incomplete-questionnaire reminder delivery."""

from app.runtime import idle


def main() -> None:
    idle("notification-service worker")


if __name__ == "__main__":
    main()
